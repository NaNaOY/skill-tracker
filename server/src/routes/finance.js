/**
 * 金融资讯 API 路由
 * GET /api/finance - 获取金融资讯列表
 * POST /api/finance/update - 手动触发金融资讯更新
 */
import express from 'express';
import { getNews } from '../db/index.js';
import { triggerFinanceUpdate, getIsFinanceUpdating } from '../services/scheduler.js';
import logger from '../utils/logger.js';

const router = express.Router();

function success(data, message = 'success') {
  return { code: 200, data, message };
}

function error(message, code = 500) {
  return { code, data: null, message };
}

/**
 * GET /api/finance
 * 获取金融资讯列表
 * 查询参数：page（默认1），limit（默认20）
 */
router.get('/', (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;

    // 从 news 表中查询 category='finance' 的数据
    const result = getNews('finance', page, limit);

    logger.info(`查询金融资讯成功: page=${page}, count=${result.items.length}, total=${result.total}`);
    res.json(success(result));
  } catch (err) {
    logger.error(`查询金融资讯失败: ${err.message}`);
    res.status(500).json(error(`获取金融资讯失败: ${err.message}`));
  }
});

/**
 * POST /api/finance/update
 * 手动触发金融资讯更新
 */
router.post('/update', async (req, res) => {
  try {
    if (getIsFinanceUpdating()) {
      return res.status(409).json({
        code: 409,
        data: null,
        message: '金融资讯更新任务正在执行中，请稍后再试',
      });
    }

    logger.info('收到手动金融资讯更新请求');
    const result = await triggerFinanceUpdate();
    res.json(success(result, '金融资讯更新完成'));
  } catch (err) {
    logger.error(`手动金融资讯更新失败: ${err.message}`);
    res.status(500).json(error(`金融资讯更新失败: ${err.message}`));
  }
});

export default router;
