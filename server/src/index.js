/**
 * Express 服务入口
 * 初始化 Express 应用、注册路由、启动定时任务、首次启动自动抓取
 * 生产模式下同时托管前端静态文件
 */
import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import config from './config/index.js';
import logger from './utils/logger.js';

// 路由模块
import skillsRouter from './routes/skills.js';
import newsRouter from './routes/news.js';
import statusRouter from './routes/status.js';
import financeRouter from './routes/finance.js';

// 定时任务
import { start as startScheduler, runUpdateJob, runFinanceUpdate } from './services/scheduler.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 创建 Express 应用
const app = express();

// ===== 中间件 =====
// CORS 跨域支持
app.use(cors());
// JSON 请求体解析
app.use(express.json());
// URL 编码请求体解析
app.use(express.urlencoded({ extended: true }));

// 请求日志中间件
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.url}`);
  next();
});

// ===== 路由注册 =====
// 健康检查接口
app.get('/api/health', (req, res) => {
  res.json({ code: 200, data: 'ok', message: 'success' });
});

// 技能榜单 API
app.use('/api/skills', skillsRouter);
// AI 资讯 API
app.use('/api/news', newsRouter);
// 金融资讯 API
app.use('/api/finance', financeRouter);
// 状态 API（包含 /status 和 /update）
app.use('/api', statusRouter);

// ===== 静态文件服务（生产模式） =====
const publicDir = path.join(__dirname, '../public');
if (fs.existsSync(publicDir)) {
  // 托管前端构建产物
  app.use(express.static(publicDir));

  // SPA fallback - 所有非 API 请求返回 index.html
  app.get('*', (req, res, next) => {
    // API 请求不走 SPA fallback
    if (req.path.startsWith('/api/')) {
      return next();
    }
    res.sendFile(path.join(publicDir, 'index.html'));
  });

  logger.info(`生产模式：已启用静态文件服务，目录: ${publicDir}`);
}

// ===== 全局错误处理 =====
app.use((err, req, res, next) => {
  logger.error(`未处理的错误: ${err.message}`);
  res.status(500).json({
    code: 500,
    data: null,
    message: `服务器内部错误: ${err.message}`,
  });
});

// ===== 启动服务 =====
const server = app.listen(config.port, async () => {
  logger.info(`========================================`);
  logger.info(`Skill Tracker 服务已启动`);
  logger.info(`端口: ${config.port}`);
  logger.info(`时区: ${config.timezone}`);
  logger.info(`定时任务: "${config.cronSchedule}" (UTC → 北京 08:00)`);
  logger.info(`数据保留: skills=${config.skillsRetentionDays}天, news=${config.newsRetentionDays}天`);
  logger.info(`========================================`);

  // 启动定时任务
  startScheduler();

  // 首次启动自动触发一次抓取
  logger.info('首次启动，自动触发一次数据抓取...');
  try {
    await runUpdateJob();
    await runFinanceUpdate();
    logger.info('首次抓取完成');
  } catch (err) {
    logger.error(`首次抓取失败: ${err.message}`);
  }
});

// 优雅关闭
process.on('SIGTERM', () => {
  logger.info('收到 SIGTERM 信号，正在关闭服务...');
  server.close(() => {
    logger.info('服务已关闭');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  logger.info('收到 SIGINT 信号，正在关闭服务...');
  server.close(() => {
    logger.info('服务已关闭');
    process.exit(0);
  });
});

export default app;
