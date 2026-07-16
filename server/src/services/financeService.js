/**
 * 金融资讯服务
 * 数据源：东方财富全球资讯（7×24 滚动财经快讯）
 * API: https://np-weblist.eastmoney.com/comm/web/getFastNewsList
 * 免费无 key，无需鉴权
 */
import axios from 'axios';
import crypto from 'crypto';
import { retryWithBackoff } from '../utils/retry.js';
import logger from '../utils/logger.js';

const EASTMONEY_NEWS_URL = 'https://np-weblist.eastmoney.com/comm/web/getFastNewsList';
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36';

/**
 * 获取东方财富全球资讯（7×24 滚动财经快讯）
 * @param {number} pageSize - 获取条数，默认 50
 * @returns {Promise<Array>} FinanceNewsItem 数组
 */
export async function fetchFinanceNews(pageSize = 50) {
  logger.info(`开始获取东财全球资讯（${pageSize}条）...`);

  try {
    const response = await retryWithBackoff(async () => {
      return await axios.get(EASTMONEY_NEWS_URL, {
        params: {
          client: 'web',
          biz: 'web_724',
          fastColumn: '102',
          sortEnd: '',
          pageSize: String(pageSize),
          req_trace: crypto.randomUUID(),
        },
        headers: {
          'User-Agent': UA,
          'Referer': 'https://kuaixun.eastmoney.com/',
        },
        timeout: 15000,
      });
    });

    const fastNewsList = response.data?.data?.fastNewsList || [];

    const items = fastNewsList.map((item, index) => ({
      id: crypto
        .createHash('md5')
        .update(item.title + item.showTime)
        .digest('hex'),
      title: item.title || '',
      source: '东方财富',
      summary: (item.summary || '').slice(0, 200),
      url: '',
      category: 'finance',
      publishedAt: item.showTime || new Date().toISOString(),
      fetchedAt: new Date().toISOString(),
    }));

    // 去重：同一标题只保留最新一条
    const seen = new Set();
    const deduped = items.filter((item) => {
      if (seen.has(item.title)) return false;
      seen.add(item.title);
      return true;
    });

    logger.info(`东财全球资讯获取成功，共 ${deduped.length} 条（去重前 ${items.length} 条）`);
    return deduped;
  } catch (error) {
    logger.error(`东财全球资讯获取失败: ${error.message}`);
    return [];
  }
}

export default { fetchFinanceNews };
