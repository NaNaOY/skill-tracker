/**
 * AI 资讯 API 路由
 * GET /api/news - 获取资讯列表
 * GET /api/news/categories - 获取资讯分类列表
 */
import express from 'express';
import { getNews, getNewsCategories } from '../db/index.js';
import { triggerNewsUpdate, getIsUpdating } from '../services/scheduler.js';
import logger from '../utils/logger.js';

const router = express.Router();

/**
 * 统一响应格式
 * @param {*} data - 响应数据
 * @param {string} message - 响应消息
 * @returns {Object} { code, data, message }
 */
function success(data, message = 'success') {
  return { code: 200, data, message };
}

function error(message, code = 500) {
  return { code, data: null, message };
}

/**
 * GET /api/news
 * 获取资讯列表
 * 查询参数：
 *   - category: 可选 (news/paper/project/all)，默认 all
 *   - page: 可选，默认 1
 *   - limit: 可选，默认 20
 */
router.get('/', (req, res) => {
  try {
    const category = req.query.category || 'all';
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 20));

    const result = getNews(category, page, limit);

    logger.info(
      `查询资讯列表成功: category=${category}, page=${page}, total=${result.total}`
    );
    res.json(success(result));
  } catch (err) {
    logger.error(`查询资讯列表失败: ${err.message}`);
    res.status(500).json(error(`获取资讯列表失败: ${err.message}`));
  }
});

/**
 * GET /api/news/categories
 * 获取资讯分类列表及各分类数量
 */
router.get('/categories', (req, res) => {
  try {
    const categories = getNewsCategories();

    // 确保始终返回全部分类（即使某分类无数据）
    const defaultCategories = [
      { id: 'all', label: '全部', count: 0 },
      { id: 'news', label: '新闻', count: 0 },
      { id: 'paper', label: '论文', count: 0 },
      { id: 'project', label: '项目', count: 0 },
    ];

    // 合并数据库查询结果与默认分类
    const categoryMap = {};
    for (const cat of categories) {
      categoryMap[cat.id] = cat.count;
    }

    const result = defaultCategories.map((cat) => ({
      ...cat,
      count: cat.id === 'all'
        ? Object.values(categoryMap).reduce((sum, n) => sum + n, 0)
        : categoryMap[cat.id] || 0,
    }));

    logger.info(`查询资讯分类成功: ${result.length} 个分类`);
    res.json(success(result));
  } catch (err) {
    logger.error(`查询资讯分类失败: ${err.message}`);
    res.status(500).json(error(`获取资讯分类失败: ${err.message}`));
  }
});

/**
 * POST /api/news/update
 * 手动触发 AI 资讯单独更新
 */
router.post('/update', async (req, res) => {
  try {
    if (getIsUpdating()) {
      return res.status(409).json({
        code: 409,
        data: null,
        message: '更新任务正在执行中，请稍后再试',
      });
    }

    logger.info('收到手动 AI 资讯更新请求');
    const status = await triggerNewsUpdate();
    res.json(success(status, 'AI 资讯更新完成'));
  } catch (err) {
    logger.error(`手动 AI 资讯更新失败: ${err.message}`);
    res.status(500).json(error(`AI 资讯更新失败: ${err.message}`));
  }
});

export default router;
