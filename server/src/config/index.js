/**
 * 配置中心
 * 统一读取 .env 环境变量，导出全局配置对象
 */
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 加载 .env 文件
dotenv.config({ path: path.join(__dirname, '../../.env') });

// 配置对象
const config = {
  // 服务端口
  port: parseInt(process.env.PORT || '3001', 10),

  // GitHub API Token（兜底用）
  githubToken: process.env.GITHUB_TOKEN || '',

  // 时区配置
  timezone: process.env.TIMEZONE || 'Asia/Shanghai',

  // 定时任务 cron 表达式（UTC 00:00 = 北京 08:00）
  cronSchedule: process.env.CRON_SCHEDULE || '0 0 * * *',

  // 数据保留策略
  skillsRetentionDays: parseInt(process.env.SKILLS_RETENTION_DAYS || '7', 10),
  newsRetentionDays: parseInt(process.env.NEWS_RETENTION_DAYS || '30', 10),

  // 资讯按类别的最大保留条数（每次写入后即时清理超出部分）
  // 关注类（AI 资讯：新闻/论文/项目）滚动窗口
  newsMaxRows: parseInt(process.env.NEWS_MAX_ROWS || '100', 10),
  // 金融资讯滚动窗口（每小时高频追加，窗口更小以保证时效性）
  financeMaxRows: parseInt(process.env.FINANCE_MAX_ROWS || '200', 10),

  // 日志级别
  logLevel: process.env.LOG_LEVEL || 'info',

  // 数据源 URL
  dataSources: {
    githubTrending: process.env.GITHUB_TRENDING_URL || 'https://github.com/trending?since=daily',
    hnApi: process.env.HN_API_URL || 'https://hn.algolia.com/api/v1/search_by_date?query=AI&tags=story',
    arxivApi: process.env.ARXIV_API_URL || 'http://export.arxiv.org/api/query?search_query=cat:cs.AI&sortBy=submittedDate',
    jiqizhixinRss: process.env.JIQIZHIXIN_RSS_URL || 'https://www.jiqizhixin.com/rss',
  },

  // HTTP 请求配置
  http: {
    timeout: 15000, // 15秒超时
    maxRedirects: 5,
    headers: {
      'User-Agent': 'SkillTracker/1.0 (https://github.com/skill-tracker)',
      'Accept': 'text/html,application/json,application/xml',
    },
  },

  // GitHub API 请求头（含 Token）
  githubHeaders: {
    'User-Agent': 'SkillTracker/1.0',
    'Accept': 'application/vnd.github.v3+json',
    ...(process.env.GITHUB_TOKEN ? { Authorization: `token ${process.env.GITHUB_TOKEN}` } : {}),
  },

  // 数据库文件路径
  dbPath: path.join(__dirname, '../data/skill_tracker.db'),
};

export default config;
