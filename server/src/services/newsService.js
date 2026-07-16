/**
 * AI 资讯聚合服务
 * 多源数据聚合：Hacker News + arXiv + RSS（机器之心）
 * 统一为 NewsItem 数据结构，支持去重和排序
 */
import axios from 'axios';
import RSSParser from 'rss-parser';
import crypto from 'crypto';
import config from '../config/index.js';
import { retryWithBackoff } from '../utils/retry.js';
import logger from '../utils/logger.js';

// RSS 解析器实例
const rssParser = new RSSParser({
  timeout: config.http.timeout,
  headers: config.http.headers,
});

/**
 * 聚合所有数据源的 AI 资讯
 * 并行抓取 → 去重 → 按时间排序
 * @returns {Promise<Array>} NewsItem 数组
 */
export async function fetchAllNews() {
  logger.info('开始聚合 AI 资讯...');

  try {
    // 并行抓取所有数据源
    const [hnNews, arxivNews, rssNews] = await Promise.allSettled([
      fetchHackerNews(),
      fetchArxiv(),
      fetchRSSFeeds(),
    ]);

    let allItems = [];

    // Hacker News
    if (hnNews.status === 'fulfilled') {
      allItems = allItems.concat(hnNews.value);
      logger.info(`Hacker News 获取成功: ${hnNews.value.length} 条`);
    } else {
      logger.warn(`Hacker News 获取失败: ${hnNews.reason?.message}`);
    }

    // arXiv
    if (arxivNews.status === 'fulfilled') {
      allItems = allItems.concat(arxivNews.value);
      logger.info(`arXiv 获取成功: ${arxivNews.value.length} 条`);
    } else {
      logger.warn(`arXiv 获取失败: ${arxivNews.reason?.message}`);
    }

    // RSS
    if (rssNews.status === 'fulfilled') {
      allItems = allItems.concat(rssNews.value);
      logger.info(`RSS 获取成功: ${rssNews.value.length} 条`);
    } else {
      logger.warn(`RSS 获取失败: ${rssNews.reason?.message}`);
    }

    // 去重
    allItems = deduplicate(allItems);
    logger.info(`去重后资讯数: ${allItems.length} 条`);

    // 按发布时间倒序排序
    allItems = sortByDate(allItems);

    // 最多保留 30 条
    allItems = allItems.slice(0, 30);

    logger.info(`AI 资讯聚合完成，共 ${allItems.length} 条`);
    return allItems;
  } catch (error) {
    logger.error(`AI 资讯聚合失败: ${error.message}`);
    return [];
  }
}

/**
 * 抓取 Hacker News AI 相关资讯
 * 使用 HN Algolia API
 * @returns {Promise<Array>} NewsItem 数组
 */
export async function fetchHackerNews() {
  const response = await retryWithBackoff(async () => {
    return await axios.get(config.dataSources.hnApi, {
      timeout: config.http.timeout,
      headers: { 'User-Agent': config.http.headers['User-Agent'] },
    });
  });

  const hits = response.data.hits || [];
  const now = new Date().toISOString();

  return hits
    .filter((hit) => hit.title && hit.url)
    .slice(0, 15) // 最多取 15 条
    .map((hit) => ({
      id: generateId(hit.url || hit.objectID),
      title: hit.title,
      source: 'Hacker News',
      summary: truncateText(hit.story_text || hit.title, 200),
      url: hit.url,
      category: 'news',
      publishedAt: hit.created_at
        ? new Date(hit.created_at).toISOString()
        : now,
      fetchedAt: now,
    }));
}

/**
 * 抓取 arXiv AI 论文
 * 使用 arXiv API（返回 Atom XML 格式）
 * @returns {Promise<Array>} NewsItem 数组
 */
export async function fetchArxiv() {
  const response = await retryWithBackoff(async () => {
    return await axios.get(config.dataSources.arxivApi, {
      timeout: config.http.timeout,
      headers: { 'User-Agent': config.http.headers['User-Agent'] },
    });
  });

  const xml = response.data;
  const now = new Date().toISOString();
  const items = [];

  // 解析 arXiv Atom XML
  // 使用正则匹配 entry 节点
  const entryRegex = /<entry>([\s\S]*?)<\/entry>/g;
  let match;
  let count = 0;

  while ((match = entryRegex.exec(xml)) !== null && count < 15) {
    const entry = match[1];

    // 提取标题
    const titleMatch = entry.match(/<title>([\s\S]*?)<\/title>/);
    const title = titleMatch ? titleMatch[1].trim().replace(/\n/g, ' ') : '';

    // 提取摘要
    const summaryMatch = entry.match(/<summary>([\s\S]*?)<\/summary>/);
    const summary = summaryMatch ? summaryMatch[1].trim().replace(/\n/g, ' ') : '';

    // 提取链接
    const linkMatch = entry.match(/<id>([\s\S]*?)<\/id>/);
    const url = linkMatch ? linkMatch[1].trim() : '';

    // 提取发布时间
    const publishedMatch = entry.match(/<published>([\s\S]*?)<\/published>/);
    const publishedAt = publishedMatch
      ? new Date(publishedMatch[1].trim()).toISOString()
      : now;

    if (title && url) {
      items.push({
        id: generateId(url),
        title,
        source: 'arXiv',
        summary: truncateText(summary, 200),
        url,
        category: 'paper',
        publishedAt,
        fetchedAt: now,
      });
      count++;
    }
  }

  return items;
}

/**
 * 抓取 RSS 订阅源（机器之心等）
 * @returns {Promise<Array>} NewsItem 数组
 */
export async function fetchRSSFeeds() {
  const now = new Date().toISOString();
  const items = [];

  try {
    const feed = await retryWithBackoff(async () => {
      return await rssParser.parseURL(config.dataSources.jiqizhixinRss);
    });

    if (!feed.items || feed.items.length === 0) {
      logger.warn('RSS Feed 无内容');
      return [];
    }

    // 最多取 15 条
    for (const item of feed.items.slice(0, 15)) {
      items.push({
        id: generateId(item.link || item.title),
        title: item.title || '',
        source: '机器之心',
        summary: truncateText(
          item.contentSnippet || item.content || item.title || '',
          200
        ),
        url: item.link || '',
        category: 'news',
        publishedAt: item.isoDate
          ? new Date(item.isoDate).toISOString()
          : item.pubDate
          ? new Date(item.pubDate).toISOString()
          : now,
        fetchedAt: now,
      });
    }
  } catch (error) {
    logger.warn(`RSS 抓取失败，跳过该数据源: ${error.message}`);
  }

  return items;
}

/**
 * 生成资讯唯一 ID（基于 URL 的哈希）
 * @param {string} text - 用于生成 ID 的文本
 * @returns {string} MD5 哈希值
 */
function generateId(text) {
  return crypto.createHash('md5').update(text).digest('hex');
}

/**
 * 截断文本到指定长度
 * @param {string} text - 原始文本
 * @param {number} maxLength - 最大长度
 * @returns {string} 截断后的文本
 */
function truncateText(text, maxLength = 200) {
  if (!text) return '';
  const cleaned = text.replace(/<[^>]*>/g, '').trim();
  if (cleaned.length <= maxLength) return cleaned;
  return cleaned.substring(0, maxLength) + '...';
}

/**
 * 资讯去重（基于 URL 或标题相似度）
 * @param {Array} items - NewsItem 数组
 * @returns {Array} 去重后的数组
 */
function deduplicate(items) {
  const seen = new Set();
  const result = [];

  for (const item of items) {
    // 使用 ID 去重
    if (seen.has(item.id)) continue;
    seen.add(item.id);
    result.push(item);
  }

  return result;
}

/**
 * 按发布时间倒序排序
 * @param {Array} items - NewsItem 数组
 * @returns {Array} 排序后的数组
 */
function sortByDate(items) {
  return items.sort((a, b) => {
    const dateA = new Date(a.publishedAt).getTime();
    const dateB = new Date(b.publishedAt).getTime();
    return dateB - dateA;
  });
}

export default { fetchAllNews, fetchHackerNews, fetchArxiv, fetchRSSFeeds };
