/**
 * GitHub Trending 爬取服务
 * 使用 axios + cheerio 爬取 GitHub Trending 页面
 * GitHub Search API 作为兜底方案
 */
import axios from 'axios';
import * as cheerio from 'cheerio';
import crypto from 'crypto';
import config from '../config/index.js';
import { retryWithBackoff } from '../utils/retry.js';
import logger from '../utils/logger.js';

/**
 * 爬取 GitHub Trending 榜单
 * @param {string} since - 榜单周期：daily（日榜）/ weekly（周榜）/ monthly（月榜），默认 daily
 * @returns {Promise<Array>} SkillItem 数组（最多 10 条）
 */
export async function fetchTrending(since = 'daily') {
  const validPeriods = ['daily', 'weekly', 'monthly'];
  const period = validPeriods.includes(since) ? since : 'daily';
  logger.info(`开始抓取 GitHub Trending（${period}）...`);

  try {
    // 使用重试机制请求 Trending 页面
    const trendingUrl = `${config.dataSources.githubTrending}?since=${period}`;
    const html = await retryWithBackoff(async () => {
      const response = await axios.get(trendingUrl, {
        headers: config.http.headers,
        timeout: config.http.timeout,
        maxRedirects: config.http.maxRedirects,
      });
      return response.data;
    });

    // 解析 HTML 页面
    const items = parseTrendingPage(html);

    if (items.length === 0) {
      logger.warn(`GitHub Trending（${period}）页面解析结果为空，尝试使用 GitHub Search API 兜底`);
      return await fetchTrendingFromApi(period);
    }

    logger.info(`GitHub Trending（${period}）抓取成功，共 ${items.length} 条`);
    return items;
  } catch (error) {
    logger.error(`GitHub Trending（${period}）爬取失败: ${error.message}`);
    // 兜底：使用 GitHub Search API
    logger.info(`使用 GitHub Search API 兜底获取热门仓库（${period}）...`);
    return await fetchTrendingFromApi(period);
  }
}

/**
 * 解析 GitHub Trending HTML 页面
 * @param {string} html - HTML 内容
 * @returns {Array} SkillItem 数组
 */
function parseTrendingPage(html) {
  const $ = cheerio.load(html);
  const items = [];

  // 解析 Trending 页面的仓库列表项
  // GitHub Trending 页面结构：article.Box-row 包含每个仓库
  $('article.Box-row').each((index, element) => {
    if (index >= 10) return false; // 只取前 10 名

    const $el = $(element);

    // 提取仓库名称 owner/repo
    const repoLink = $el.find('h2 a').attr('href');
    const repoName = repoLink ? repoLink.replace(/^\//, '').trim() : '';

    if (!repoName) return;

    // 提取仓库简介
    const description = $el.find('p').text().trim();

    // 提取编程语言
    const language = $el.find('[itemprop="programmingLanguage"]').text().trim();

    // 提取 Star 总数
    const starsText = $el.find('.Link--muted.d-inline-block.mr-3').first().text().trim();
    const stars = parseNumber(starsText);

    // 提取 Fork 数
    const forksText = $el.find('.Link--muted.d-inline-block').last().text().trim();
    const forks = parseNumber(forksText);

    // 提取今日 Star 增长量
    const starsTodayText = $el.find('.float-sm-right').text().trim();
    const starsToday = parseNumber(starsTodayText.replace(/[^\d]/g, ''));

    // 提取头像 URL
    const avatarSrc = $el.find('img.avatar').attr('src');
    const avatar = avatarSrc
      ? avatarSrc.startsWith('http')
        ? avatarSrc
        : `https://github.com${avatarSrc}`
      : '';

    items.push({
      rank: index + 1,
      repoName,
      description: description || '',
      stars,
      starsToday,
      language: language || '',
      forks,
      url: `https://github.com/${repoName}`,
      avatar,
    });
  });

  return items;
}

/**
 * 使用 GitHub Search API 获取热门仓库（周榜/月榜专用）
 * 根据周期查询最近创建的高 Star 项目，确保三个榜单数据有明确区别
 * @param {string} since - 榜单周期：weekly（7天）/ monthly（30天）
 * @returns {Promise<Array>} SkillItem 数组
 */
async function fetchTrendingFromApi(since = 'weekly') {
  try {
    const now = new Date();
    let createdAfter;
    let minStars;

    if (since === 'monthly') {
      // 月榜：最近 30 天创建的高 Star 项目
      createdAfter = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      minStars = 50;
    } else {
      // 周榜：最近 7 天创建的高 Star 项目
      createdAfter = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      minStars = 20;
    }

    const dateStr = createdAfter.toISOString().split('T')[0];
    const query = `stars:>${minStars}+created:>${dateStr}&sort=stars&order=desc&per_page=10`;
    const apiUrl = `https://api.github.com/search/repositories?q=${query}`;

    const response = await retryWithBackoff(async () => {
      return await axios.get(apiUrl, {
        headers: config.githubHeaders,
        timeout: config.http.timeout,
      });
    });

    const repos = response.data.items || [];
    const items = repos.map((repo, index) => ({
      rank: index + 1,
      repoName: repo.full_name,
      description: repo.description || '',
      stars: repo.stargazers_count,
      starsToday: 0,
      language: repo.language || '',
      forks: repo.forks_count,
      url: repo.html_url,
      avatar: repo.owner?.avatar_url || '',
    }));

    logger.info(`GitHub Search API 获取成功（${since}，created after ${dateStr}），共 ${items.length} 条`);
    return items;
  } catch (error) {
    logger.error(`GitHub Search API 获取失败（${since}）: ${error.message}`);
    return [];
  }
}

/**
 * 获取全站 Star 总数最高的仓库（总榜）
 * 使用 GitHub Search API 按 Star 总数降序排列
 * @returns {Promise<Array>} SkillItem 数组（最多 10 条）
 */
export async function fetchTopStars() {
  logger.info('开始获取 GitHub 全站 Star 总榜...');

  try {
    // 按 Star 总数降序排列，取前 10
    const query = 'stars:>10000&sort=stars&order=desc&per_page=10';
    const apiUrl = `https://api.github.com/search/repositories?q=${query}`;

    const response = await retryWithBackoff(async () => {
      return await axios.get(apiUrl, {
        headers: config.githubHeaders,
        timeout: config.http.timeout,
      });
    });

    const repos = response.data.items || [];
    const items = repos.map((repo, index) => ({
      rank: index + 1,
      repoName: repo.full_name,
      description: repo.description || '',
      stars: repo.stargazers_count,
      starsToday: 0, // 总榜不关注单日增长
      language: repo.language || '',
      forks: repo.forks_count,
      url: repo.html_url,
      avatar: repo.owner?.avatar_url || '',
    }));

    logger.info(`GitHub 全站 Star 总榜获取成功，共 ${items.length} 条`);
    return items;
  } catch (error) {
    logger.error(`GitHub 全站 Star 总榜获取失败: ${error.message}`);
    return [];
  }
}

/**
 * 解析数字字符串（如 "1,234" → 1234，"1.2k" → 1200）
 * @param {string} text - 数字文本
 * @returns {number} 解析后的数字
 */
function parseNumber(text) {
  if (!text) return 0;

  const cleaned = text.trim().toLowerCase().replace(/,/g, '');

  // 处理 k/m 后缀
  if (cleaned.includes('k')) {
    return Math.round(parseFloat(cleaned) * 1000);
  }
  if (cleaned.includes('m')) {
    return Math.round(parseFloat(cleaned) * 1000000);
  }

  const num = parseInt(cleaned.replace(/[^\d]/g, ''), 10);
  return isNaN(num) ? 0 : num;
}

export { fetchTrendingFromApi };
export default { fetchTrending, fetchTopStars, fetchTrendingFromApi };
