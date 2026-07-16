/**
 * 定时任务调度器
 * 使用 node-cron 注册定时任务，编排数据抓取→存储→状态更新流程
 * 支持手动触发更新
 */
import cron from 'node-cron';
import config from '../config/index.js';
import { fetchTrending, fetchTopStars, fetchTrendingFromApi } from './githubService.js';
import { fetchAllNews } from './newsService.js';
import { fetchFinanceNews } from './financeService.js';
import {
  saveSkills,
  saveNews,
  saveUpdateLog,
  getLatestStatus,
  cleanOldData,
  enforceMaxRows,
} from '../db/index.js';
import logger from '../utils/logger.js';

// 更新任务锁，防止并发执行
let isUpdating = false;
let isFinanceUpdating = false;

/**
 * 获取北京时间今天的日期字符串
 * UTC+8 时区
 * @returns {string} YYYY-MM-DD
 */
function getBeijingToday() {
  const now = new Date();
  // 转换为北京时间（UTC+8）
  const beijingTime = new Date(now.getTime() + 8 * 60 * 60 * 1000);
  const year = beijingTime.getUTCFullYear();
  const month = String(beijingTime.getUTCMonth() + 1).padStart(2, '0');
  const day = String(beijingTime.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * 执行完整的更新任务
 * 1. 抓取 GitHub Trending
 * 2. 聚合 AI 资讯
 * 3. 写入数据库
 * 4. 清理过期数据
 * 5. 更新状态日志
 * @returns {Promise<Object>} 更新结果状态
 */
export async function runUpdateJob() {
  // 防止并发执行
  if (isUpdating) {
    logger.warn('更新任务正在执行中，跳过本次触发');
    return getLatestStatus();
  }

  isUpdating = true;
  const startedAt = new Date().toISOString();
  logger.info('===== 开始执行更新任务 =====');

  // 记录更新中状态
  saveUpdateLog({
    status: 'updating',
    skillsCount: 0,
    newsCount: 0,
    startedAt,
    finishedAt: null,
  });

  let skillsCount = 0;
  let newsCount = 0;
  let errorMessage = null;

  try {
    // 步骤1：抓取 GitHub 榜单（总榜用 Star 总数，周榜/月榜用 Trending）
    logger.info('步骤 1/4: 抓取 GitHub 榜单（总榜/周榜/月榜）...');
    const today = getBeijingToday();
    
    // 总榜：按全站 Star 总数排名（GitHub Search API）
    try {
      const topStars = await fetchTopStars();
      if (topStars.length > 0) {
        saveSkills(topStars, today, 'daily');
        skillsCount += topStars.length;
        logger.info(`GitHub 总榜（Star总数）保存成功: ${topStars.length} 条`);
      } else {
        logger.warn('GitHub 总榜抓取结果为空');
      }
    } catch (dailyErr) {
      logger.error(`GitHub 总榜抓取失败: ${dailyErr.message}`);
    }

    // 周榜：最近 7 天创建的高 Star 新项目（GitHub Search API）
    try {
      const weeklySkills = await fetchTrendingFromApi('weekly');
      if (weeklySkills.length > 0) {
        saveSkills(weeklySkills, today, 'weekly');
        skillsCount += weeklySkills.length;
        logger.info(`GitHub 周榜保存成功: ${weeklySkills.length} 条`);
      } else {
        logger.warn('GitHub 周榜获取结果为空');
      }
    } catch (weeklyErr) {
      logger.error(`GitHub 周榜获取失败: ${weeklyErr.message}`);
    }

    // 月榜：最近 30 天创建的高 Star 新项目（GitHub Search API）
    try {
      const monthlySkills = await fetchTrendingFromApi('monthly');
      if (monthlySkills.length > 0) {
        saveSkills(monthlySkills, today, 'monthly');
        skillsCount += monthlySkills.length;
        logger.info(`GitHub 月榜保存成功: ${monthlySkills.length} 条`);
      } else {
        logger.warn('GitHub 月榜获取结果为空');
      }
    } catch (monthlyErr) {
      logger.error(`GitHub 月榜获取失败: ${monthlyErr.message}`);
    }

    // 步骤2：聚合 AI 资讯
    logger.info('步骤 2/4: 聚合 AI 资讯...');
    const news = await fetchAllNews();

    if (news.length > 0) {
      saveNews(news);
      newsCount = news.length;
      logger.info(`AI 资讯保存成功: ${newsCount} 条`);
    } else {
      logger.warn('AI 资讯聚合结果为空');
    }

    // 步骤3：清理过期数据 + 按条数上限即时清理
    logger.info('步骤 3/4: 清理过期数据...');
    cleanOldData();
    enforceMaxRows();

    // 步骤4：记录成功状态
    logger.info('步骤 4/4: 更新状态日志...');
    const finishedAt = new Date().toISOString();

    saveUpdateLog({
      status: 'success',
      skillsCount,
      newsCount,
      errorMessage: null,
      startedAt,
      finishedAt,
    });

    logger.info(`===== 更新任务完成: skills=${skillsCount}, news=${newsCount} =====`);

    return getLatestStatus();
  } catch (error) {
    // 记录失败状态
    errorMessage = error.message;
    const finishedAt = new Date().toISOString();

    logger.error(`===== 更新任务失败: ${errorMessage} =====`);

    saveUpdateLog({
      status: 'failed',
      skillsCount,
      newsCount,
      errorMessage,
      startedAt,
      finishedAt,
    });

    return getLatestStatus();
  } finally {
    isUpdating = false;
  }
}

/**
 * 手动触发更新
 * @returns {Promise<Object>} 更新结果状态
 */
export async function triggerManualUpdate() {
  logger.info('收到手动更新请求');
  return await runUpdateJob();
}

/**
 * 执行金融资讯更新任务（每小时）
 * 抓取东财全球资讯 7×24 滚动财经快讯
 * @returns {Promise<Object>} 更新结果
 */
export async function runFinanceUpdate() {
  if (isFinanceUpdating) {
    logger.warn('金融资讯更新任务正在执行中，跳过本次触发');
    return { status: 'skipped' };
  }

  isFinanceUpdating = true;
  logger.info('===== 开始执行金融资讯更新任务 =====');

  try {
    const financeNews = await fetchFinanceNews(50);

    if (financeNews.length > 0) {
      saveNews(financeNews);
      enforceMaxRows();
      logger.info(`===== 金融资讯更新完成: ${financeNews.length} 条 =====`);
    } else {
      logger.warn('金融资讯抓取结果为空');
    }

    return { status: 'success', count: financeNews.length };
  } catch (error) {
    logger.error(`===== 金融资讯更新失败: ${error.message} =====`);
    return { status: 'failed', error: error.message };
  } finally {
    isFinanceUpdating = false;
  }
}

/**
 * 手动触发金融资讯更新
 * @returns {Promise<Object>} 更新结果
 */
export async function triggerFinanceUpdate() {
  logger.info('收到手动金融资讯更新请求');
  return await runFinanceUpdate();
}

/**
 * 启动定时任务
 * cron 表达式 "0 0 * * *" → UTC 00:00 = 北京时间 08:00
 */
export function start() {
  // 验证 cron 表达式
  if (!cron.validate(config.cronSchedule)) {
    logger.error(`无效的 cron 表达式: ${config.cronSchedule}`);
    return;
  }

  // 注册定时任务
  const job = cron.schedule(
    config.cronSchedule,
    async () => {
      logger.info('定时任务触发（北京时间 08:00）');
      await runUpdateJob();
    },
    {
      timezone: 'UTC', // 使用 UTC 时区，cron 表达式基于 UTC
    }
  );

  logger.info(`定时任务已启动，cron 表达式: "${config.cronSchedule}" (UTC)，对应北京时间 08:00`);

  // 金融资讯定时任务：每小时更新一次（UTC 整点）
  const financeCron = '0 * * * *';
  if (cron.validate(financeCron)) {
    const financeJob = cron.schedule(
      financeCron,
      async () => {
        logger.info('金融资讯定时任务触发（每小时）');
        await runFinanceUpdate();
      },
      { timezone: 'UTC' }
    );
    logger.info(`金融资讯定时任务已启动，cron 表达式: "${financeCron}" (UTC)，每小时更新一次`);
    return { job, financeJob };
  }

  return job;
}

/**
 * 检查是否正在更新中
 * @returns {boolean}
 */
export function getIsUpdating() {
  return isUpdating;
}

export function getIsFinanceUpdating() {
  return isFinanceUpdating;
}

/**
 * 执行 GitHub 榜单单独更新任务
 * 只抓取并保存总榜/周榜/月榜，不更新 AI 资讯
 * @returns {Promise<Object>} 更新结果状态
 */
export async function runSkillsUpdate() {
  if (isUpdating) {
    logger.warn('更新任务正在执行中，跳过本次技能榜单更新');
    return getLatestStatus();
  }

  isUpdating = true;
  const startedAt = new Date().toISOString();
  logger.info('===== 开始执行技能榜单更新任务 =====');

  saveUpdateLog({
    status: 'updating',
    skillsCount: 0,
    newsCount: 0,
    startedAt,
    finishedAt: null,
  });

  let skillsCount = 0;
  let errorMessage = null;

  try {
    const today = getBeijingToday();

    // 总榜
    try {
      const topStars = await fetchTopStars();
      if (topStars.length > 0) {
        saveSkills(topStars, today, 'daily');
        skillsCount += topStars.length;
        logger.info(`GitHub 总榜保存成功: ${topStars.length} 条`);
      }
    } catch (err) {
      logger.error(`GitHub 总榜抓取失败: ${err.message}`);
    }

    // 周榜
    try {
      const weeklySkills = await fetchTrendingFromApi('weekly');
      if (weeklySkills.length > 0) {
        saveSkills(weeklySkills, today, 'weekly');
        skillsCount += weeklySkills.length;
        logger.info(`GitHub 周榜保存成功: ${weeklySkills.length} 条`);
      }
    } catch (err) {
      logger.error(`GitHub 周榜获取失败: ${err.message}`);
    }

    // 月榜
    try {
      const monthlySkills = await fetchTrendingFromApi('monthly');
      if (monthlySkills.length > 0) {
        saveSkills(monthlySkills, today, 'monthly');
        skillsCount += monthlySkills.length;
        logger.info(`GitHub 月榜保存成功: ${monthlySkills.length} 条`);
      }
    } catch (err) {
      logger.error(`GitHub 月榜获取失败: ${err.message}`);
    }

    // 清理
    cleanOldData();
    enforceMaxRows();

    const finishedAt = new Date().toISOString();
    saveUpdateLog({
      status: 'success',
      skillsCount,
      newsCount: 0,
      errorMessage: null,
      startedAt,
      finishedAt,
    });

    logger.info(`===== 技能榜单更新完成: skills=${skillsCount} =====`);
    return getLatestStatus();
  } catch (error) {
    errorMessage = error.message;
    const finishedAt = new Date().toISOString();
    logger.error(`===== 技能榜单更新失败: ${errorMessage} =====`);
    saveUpdateLog({
      status: 'failed',
      skillsCount,
      newsCount: 0,
      errorMessage,
      startedAt,
      finishedAt,
    });
    return getLatestStatus();
  } finally {
    isUpdating = false;
  }
}

/**
 * 执行 AI 资讯单独更新任务
 * 只聚合并保存 AI 资讯，不更新 GitHub 榜单
 * @returns {Promise<Object>} 更新结果状态
 */
export async function runNewsUpdate() {
  if (isUpdating) {
    logger.warn('更新任务正在执行中，跳过本次 AI 资讯更新');
    return getLatestStatus();
  }

  isUpdating = true;
  const startedAt = new Date().toISOString();
  logger.info('===== 开始执行 AI 资讯更新任务 =====');

  saveUpdateLog({
    status: 'updating',
    skillsCount: 0,
    newsCount: 0,
    startedAt,
    finishedAt: null,
  });

  let newsCount = 0;
  let errorMessage = null;

  try {
    const news = await fetchAllNews();

    if (news.length > 0) {
      saveNews(news);
      newsCount = news.length;
      logger.info(`AI 资讯保存成功: ${newsCount} 条`);
    } else {
      logger.warn('AI 资讯聚合结果为空');
    }

    // 清理
    cleanOldData();
    enforceMaxRows();

    const finishedAt = new Date().toISOString();
    saveUpdateLog({
      status: 'success',
      skillsCount: 0,
      newsCount,
      errorMessage: null,
      startedAt,
      finishedAt,
    });

    logger.info(`===== AI 资讯更新完成: news=${newsCount} =====`);
    return getLatestStatus();
  } catch (error) {
    errorMessage = error.message;
    const finishedAt = new Date().toISOString();
    logger.error(`===== AI 资讯更新失败: ${errorMessage} =====`);
    saveUpdateLog({
      status: 'failed',
      skillsCount: 0,
      newsCount,
      errorMessage,
      startedAt,
      finishedAt,
    });
    return getLatestStatus();
  } finally {
    isUpdating = false;
  }
}

/**
 * 手动触发技能榜单更新
 */
export async function triggerSkillsUpdate() {
  logger.info('收到手动技能榜单更新请求');
  return await runSkillsUpdate();
}

/**
 * 手动触发 AI 资讯更新
 */
export async function triggerNewsUpdate() {
  logger.info('收到手动 AI 资讯更新请求');
  return await runNewsUpdate();
}

export default { start, runUpdateJob, triggerManualUpdate, getIsUpdating, runFinanceUpdate, triggerFinanceUpdate, getIsFinanceUpdating, runSkillsUpdate, triggerSkillsUpdate, runNewsUpdate, triggerNewsUpdate };
