/**
 * 技能榜单 API 路由
 * GET /api/skills - 获取技能榜单
 * GET /api/skills/dates - 获取可用历史日期
 */
import express from 'express';
import { getSkills, getAvailableDates } from '../db/index.js';
import { triggerSkillsUpdate, getIsUpdating } from '../services/scheduler.js';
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
 * GET /api/skills
 * 获取技能榜单
 * 查询参数：date (可选, YYYY-MM-DD，默认今天)，period (可选, daily/weekly/monthly，默认 daily)
 */
router.get('/', (req, res) => {
  try {
    const { date, period } = req.query;

    // 验证 period 参数
    const validPeriods = ['daily', 'weekly', 'monthly'];
    const queryPeriod = validPeriods.includes(period) ? period : 'daily';

    // 默认使用今天的日期（北京时间）
    let queryDate = date;
    if (!queryDate) {
      const now = new Date();
      const beijingTime = new Date(now.getTime() + 8 * 60 * 60 * 1000);
      const year = beijingTime.getUTCFullYear();
      const month = String(beijingTime.getUTCMonth() + 1).padStart(2, '0');
      const day = String(beijingTime.getUTCDate()).padStart(2, '0');
      queryDate = `${year}-${month}-${day}`;
    }

    const skills = getSkills(queryDate, queryPeriod);

    if (skills.length === 0) {
      return res.json(success([], `暂无 ${queryDate} 的${queryPeriod === 'daily' ? '日' : queryPeriod === 'weekly' ? '周' : '月'}榜数据`));
    }

    logger.info(`查询技能榜单成功: date=${queryDate}, period=${queryPeriod}, count=${skills.length}`);
    res.json(success(skills));
  } catch (err) {
    logger.error(`查询技能榜单失败: ${err.message}`);
    res.status(500).json(error(`获取技能榜单失败: ${err.message}`));
  }
});

/**
 * GET /api/skills/dates
 * 获取可用的历史日期列表（最多 7 天）
 * 查询参数：period (可选, daily/weekly/monthly，默认 daily)
 */
router.get('/dates', (req, res) => {
  try {
    const { period } = req.query;
    const validPeriods = ['daily', 'weekly', 'monthly'];
    const queryPeriod = validPeriods.includes(period) ? period : 'daily';

    const dates = getAvailableDates(queryPeriod);
    logger.info(`查询可用日期列表成功: period=${queryPeriod}, ${dates.length} 个日期`);
    res.json(success(dates));
  } catch (err) {
    logger.error(`查询可用日期失败: ${err.message}`);
    res.status(500).json(error(`获取可用日期失败: ${err.message}`));
  }
});

/**
 * POST /api/skills/update
 * 手动触发技能榜单单独更新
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

    logger.info('收到手动技能榜单更新请求');
    const status = await triggerSkillsUpdate();
    res.json(success(status, '技能榜单更新完成'));
  } catch (err) {
    logger.error(`手动技能榜单更新失败: ${err.message}`);
    res.status(500).json(error(`技能榜单更新失败: ${err.message}`));
  }
});

export default router;
