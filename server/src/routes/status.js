/**
 * 状态 API 路由
 * GET /api/status - 获取更新状态
 * POST /api/update - 手动触发更新
 */
import express from 'express';
import { getLatestStatus, getDataCounts } from '../db/index.js';
import { triggerManualUpdate, getIsUpdating } from '../services/scheduler.js';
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
 * GET /api/status
 * 获取当前更新状态
 * 返回：最后更新时间、状态、技能/资讯条数、下次更新时间、错误信息
 */
router.get('/status', (req, res) => {
  try {
    const status = getLatestStatus();
    const counts = getDataCounts();

    // 合并状态与实时数据计数
    const result = {
      ...status,
      skillsCount: counts.skillsCount,
      newsCount: counts.newsCount,
      // 如果正在更新中，状态覆盖为 updating
      status: getIsUpdating() ? 'updating' : status.status,
    };

    logger.info(`查询更新状态成功: status=${result.status}`);
    res.json(success(result));
  } catch (err) {
    logger.error(`查询更新状态失败: ${err.message}`);
    res.status(500).json(error(`获取更新状态失败: ${err.message}`));
  }
});

/**
 * POST /api/update
 * 手动触发更新任务
 */
router.post('/update', async (req, res) => {
  try {
    // 检查是否正在更新中
    if (getIsUpdating()) {
      return res.status(409).json({
        code: 409,
        data: getLatestStatus(),
        message: '更新任务正在执行中，请稍后再试',
      });
    }

    logger.info('收到手动更新请求，开始执行...');
    const status = await triggerManualUpdate();

    logger.info('手动更新任务执行完成');
    res.json(success(status, '更新任务执行完成'));
  } catch (err) {
    logger.error(`手动更新失败: ${err.message}`);
    res.status(500).json(error(`手动更新失败: ${err.message}`));
  }
});

export default router;
