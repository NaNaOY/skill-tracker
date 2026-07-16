/**
 * 数据库连接 + CRUD 封装
 * 使用 better-sqlite3 同步 API 操作 SQLite 数据库
 */
import Database from 'better-sqlite3';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import config from '../config/index.js';
import logger from '../utils/logger.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 确保数据目录存在
const dataDir = path.join(__dirname, '../data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

// 读取建表 SQL
const schemaPath = path.join(__dirname, 'schema.sql');
const schemaSql = fs.readFileSync(schemaPath, 'utf-8');

// 创建数据库连接
const db = new Database(config.dbPath);

// 开启 WAL 模式提升并发性能
db.pragma('journal_mode = WAL');

// 数据库迁移：检查旧表结构，必要时重建 skills 表以支持 period 字段
// 注意：SQLite 不支持修改唯一约束，需要重建表
try {
  const columns = db.prepare("PRAGMA table_info(skills)").all();
  const hasPeriod = columns.some((col) => col.name === 'period');
  if (columns.length > 0 && !hasPeriod) {
    // 旧表没有 period 列，需要重建
    logger.info('数据库迁移：检测到旧表缺少 period 列，重建 skills 表...');
    db.exec('DROP TABLE IF EXISTS skills');
    logger.info('数据库迁移：skills 表已删除，将通过 schema.sql 重建');
  }
} catch (migrateErr) {
  // 表可能还不存在（首次启动），忽略错误
  logger.warn(`数据库迁移检查跳过: ${migrateErr.message}`);
}

// 执行建表语句（包含新表的 period 字段和索引）
db.exec(schemaSql);

logger.info(`SQLite 数据库已初始化: ${config.dbPath}`);

/**
 * 获取指定日期和周期的技能榜单
 * @param {string} date - 快照日期 YYYY-MM-DD，默认今天
 * @param {string} period - 榜单周期：daily/weekly/monthly，默认 daily
 * @returns {Array} SkillItem 数组
 */
export function getSkills(date, period = 'daily') {
  const stmt = db.prepare(`
    SELECT rank, repo_name as repoName, description, stars, stars_today as starsToday,
           language, forks, url, avatar, snapshot_date as snapshotDate, period
    FROM skills
    WHERE snapshot_date = ? AND period = ?
    ORDER BY rank ASC
  `);
  return stmt.all(date, period);
}

/**
 * 保存技能榜单快照
 * @param {Array} items - SkillItem 数组
 * @param {string} date - 快照日期 YYYY-MM-DD
 * @param {string} period - 榜单周期：daily/weekly/monthly
 */
export function saveSkills(items, date, period = 'daily') {
  // 使用事务批量插入
  const stmt = db.prepare(`
    INSERT OR REPLACE INTO skills (rank, repo_name, description, stars, stars_today, language, forks, url, avatar, snapshot_date, period)
    VALUES (@rank, @repoName, @description, @stars, @starsToday, @language, @forks, @url, @avatar, @snapshotDate, @period)
  `);

  const insertMany = db.transaction((records) => {
    for (const item of records) {
      stmt.run({
        rank: item.rank,
        repoName: item.repoName,
        description: item.description || '',
        stars: item.stars || 0,
        starsToday: item.starsToday || 0,
        language: item.language || '',
        forks: item.forks || 0,
        url: item.url,
        avatar: item.avatar || '',
        snapshotDate: date,
        period: period,
      });
    }
  });

  insertMany(items);
  logger.info(`已保存 ${items.length} 条技能数据，快照日期: ${date}，周期: ${period}`);
}

/**
 * 获取可用的历史日期列表（最多 7 天）
 * @param {string} period - 榜单周期：daily/weekly/monthly，默认 daily
 * @returns {Array} 日期字符串数组 YYYY-MM-DD
 */
export function getAvailableDates(period = 'daily') {
  const stmt = db.prepare(`
    SELECT DISTINCT snapshot_date as date
    FROM skills
    WHERE period = ?
    ORDER BY snapshot_date DESC
    LIMIT 7
  `);
  const rows = stmt.all(period);
  return rows.map((row) => row.date);
}

/**
 * 获取资讯列表（支持分类筛选与分页）
 * @param {string} category - 分类：news/paper/project/all
 * @param {number} page - 页码，从 1 开始
 * @param {number} limit - 每页条数
 * @returns {Object} { items, total, page }
 */
export function getNews(category, page = 1, limit = 20) {
  const offset = (page - 1) * limit;
  let items;
  let totalRow;

  if (category && category !== 'all') {
    const countStmt = db.prepare('SELECT COUNT(*) as total FROM news WHERE category = ?');
    const dataStmt = db.prepare(`
      SELECT id, title, source, summary, url, category, published_at as publishedAt, fetched_at as fetchedAt
      FROM news
      WHERE category = ?
      ORDER BY published_at DESC
      LIMIT ? OFFSET ?
    `);
    totalRow = countStmt.get(category);
    items = dataStmt.all(category, limit, offset);
  } else {
    // category='all'：AI 资讯的"全部"仅涵盖 AI 类目，必须排除金融资讯（finance）
    // 金融资讯有独立页面（/api/finance），不应混入 AI 资讯列表
    const countStmt = db.prepare("SELECT COUNT(*) as total FROM news WHERE category != 'finance'");
    const dataStmt = db.prepare(`
      SELECT id, title, source, summary, url, category, published_at as publishedAt, fetched_at as fetchedAt
      FROM news
      WHERE category != 'finance'
      ORDER BY published_at DESC
      LIMIT ? OFFSET ?
    `);
    totalRow = countStmt.get();
    items = dataStmt.all(limit, offset);
  }

  return {
    items,
    total: totalRow.total,
    page,
  };
}

/**
 * 保存资讯列表（批量插入，自动去重）
 * @param {Array} items - NewsItem 数组
 */
export function saveNews(items) {
  const stmt = db.prepare(`
    INSERT OR REPLACE INTO news (id, title, source, summary, url, category, published_at, fetched_at)
    VALUES (@id, @title, @source, @summary, @url, @category, @publishedAt, @fetchedAt)
  `);

  const insertMany = db.transaction((records) => {
    for (const item of records) {
      stmt.run({
        id: item.id,
        title: item.title,
        source: item.source,
        summary: item.summary || '',
        url: item.url,
        category: item.category || 'news',
        publishedAt: item.publishedAt || new Date().toISOString(),
        fetchedAt: item.fetchedAt || new Date().toISOString(),
      });
    }
  });

  insertMany(items);
  logger.info(`已保存 ${items.length} 条资讯数据`);

  // 写入后即时清理：保证每个类别不超过各自的最大条数上限
  enforceMaxRows();
}

/**
 * 按类别强制最大条数上限（滚动窗口）
 * 每次 saveNews 后调用，确保：
 *   - 关注类资讯（news/paper/project）最多保留 config.newsMaxRows 条
 *   - 金融资讯（finance）最多保留 config.financeMaxRows 条
 * 超出部分删除最旧的（按 published_at 升序，即保留最新 N 条）
 * @returns {Object} { deletedNews, deletedFinance }
 */
export function enforceMaxRows() {
  // 关注类（AI 资讯）：news / paper / project
  const newsStmt = db.prepare(`
    DELETE FROM news
    WHERE category IN ('news', 'paper', 'project')
      AND id NOT IN (
        SELECT id FROM news
        WHERE category IN ('news', 'paper', 'project')
        ORDER BY published_at DESC
        LIMIT ?
      )
  `);
  const newsResult = newsStmt.run(config.newsMaxRows);

  // 金融资讯
  const financeStmt = db.prepare(`
    DELETE FROM news
    WHERE category = 'finance'
      AND id NOT IN (
        SELECT id FROM news
        WHERE category = 'finance'
        ORDER BY published_at DESC
        LIMIT ?
      )
  `);
  const financeResult = financeStmt.run(config.financeMaxRows);

  if (newsResult.changes > 0 || financeResult.changes > 0) {
    logger.info(
      `条数上限清理完成：删除关注类资讯 ${newsResult.changes} 条，金融资讯 ${financeResult.changes} 条`
    );
  }

  return {
    deletedNews: newsResult.changes,
    deletedFinance: financeResult.changes,
  };
}

/**
 * 获取资讯分类列表及各分类数量
 * @returns {Array} [{ id, label, count }]
 */
export function getNewsCategories() {
  // 排除金融资讯（finance），它有独立页面，不属于 AI 资讯分类
  const stmt = db.prepare(`
    SELECT category as id, COUNT(*) as count
    FROM news
    WHERE category != 'finance'
    GROUP BY category
    ORDER BY count DESC
  `);
  const rows = stmt.all();

  // 分类中文标签映射
  const labelMap = {
    news: '新闻',
    paper: '论文',
    project: '项目',
  };

  return rows.map((row) => ({
    id: row.id,
    label: labelMap[row.id] || row.id,
    count: row.count,
  }));
}

/**
 * 获取最近的更新状态
 * @returns {Object} UpdateStatus 对象
 */
export function getLatestStatus() {
  const stmt = db.prepare(`
    SELECT status, skills_count as skillsCount, news_count as newsCount,
           error_message as errorMessage, started_at as startedAt, finished_at as finishedAt
    FROM update_log
    ORDER BY created_at DESC
    LIMIT 1
  `);
  const row = stmt.get();

  if (!row) {
    // 无记录时返回默认状态
    return {
      lastUpdate: null,
      status: 'idle',
      skillsCount: 0,
      newsCount: 0,
      nextUpdate: null,
      errorMessage: null,
    };
  }

  // 计算下次更新时间（北京时间 08:00 = UTC 00:00）
  const now = new Date();
  const nextUpdate = new Date(now);
  nextUpdate.setUTCHours(0, 0, 0, 0);
  // 如果今天 UTC 00:00 已过，下次是明天
  if (nextUpdate <= now) {
    nextUpdate.setUTCDate(nextUpdate.getUTCDate() + 1);
  }

  return {
    lastUpdate: row.finishedAt || row.startedAt,
    status: row.status,
    skillsCount: row.skillsCount,
    newsCount: row.newsCount,
    nextUpdate: nextUpdate.toISOString(),
    errorMessage: row.errorMessage,
  };
}

/**
 * 保存更新日志
 * @param {Object} log - 更新日志对象
 * @param {string} log.status - 状态：idle/updating/success/failed
 * @param {number} log.skillsCount - 技能条数
 * @param {number} log.newsCount - 资讯条数
 * @param {string} log.errorMessage - 错误信息
 * @param {string} log.startedAt - 开始时间
 * @param {string} log.finishedAt - 完成时间
 */
export function saveUpdateLog(log) {
  const stmt = db.prepare(`
    INSERT INTO update_log (status, skills_count, news_count, error_message, started_at, finished_at)
    VALUES (@status, @skillsCount, @newsCount, @errorMessage, @startedAt, @finishedAt)
  `);

  stmt.run({
    status: log.status || 'idle',
    skillsCount: log.skillsCount || 0,
    newsCount: log.newsCount || 0,
    errorMessage: log.errorMessage || null,
    startedAt: log.startedAt || new Date().toISOString(),
    finishedAt: log.finishedAt || null,
  });
}

/**
 * 清理过期数据
 * skills 保留 N 天，news 保留 N 天
 */
export function cleanOldData() {
  const skillsCutoff = new Date();
  skillsCutoff.setDate(skillsCutoff.getDate() - config.skillsRetentionDays);
  const skillsCutoffStr = skillsCutoff.toISOString().split('T')[0];

  const newsCutoff = new Date();
  newsCutoff.setDate(newsCutoff.getDate() - config.newsRetentionDays);
  const newsCutoffStr = newsCutoff.toISOString();

  // 清理过期技能数据
  const skillsStmt = db.prepare('DELETE FROM skills WHERE snapshot_date < ?');
  const skillsResult = skillsStmt.run(skillsCutoffStr);

  // 清理过期资讯数据
  const newsStmt = db.prepare('DELETE FROM news WHERE created_at < ?');
  const newsResult = newsStmt.run(newsCutoffStr);

  logger.info(
    `数据清理完成：删除过期技能 ${skillsResult.changes} 条，过期资讯 ${newsResult.changes} 条`
  );

  return {
    deletedSkills: skillsResult.changes,
    deletedNews: newsResult.changes,
  };
}

/**
 * 获取当前数据库中的数据统计
 * @returns {Object} { skillsCount, newsCount }
 */
export function getDataCounts() {
  const skillsCount = db.prepare('SELECT COUNT(*) as count FROM skills').get().count;
  const newsCount = db.prepare('SELECT COUNT(*) as count FROM news').get().count;
  return { skillsCount, newsCount };
}

// 导出数据库实例（供直接操作使用）
export { db };
export default {
  getSkills,
  saveSkills,
  getAvailableDates,
  getNews,
  saveNews,
  getNewsCategories,
  getLatestStatus,
  saveUpdateLog,
  cleanOldData,
  enforceMaxRows,
  getDataCounts,
};
