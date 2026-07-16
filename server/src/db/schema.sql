-- ===== Skill Tracker 数据库建表脚本 =====
-- 数据库：SQLite
-- 表结构：skills（技能榜单）、news（资讯）、update_log（更新日志）

-- 技能榜单表
-- 每日快照存储，按 snapshot_date 区分不同日期的数据
CREATE TABLE IF NOT EXISTS skills (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  rank INTEGER NOT NULL,                    -- 排名 1-10
  repo_name TEXT NOT NULL,                   -- 仓库名称 owner/repo
  description TEXT DEFAULT '',               -- 仓库简介
  stars INTEGER DEFAULT 0,                   -- 总 Star 数
  stars_today INTEGER DEFAULT 0,             -- 当日 Star 增长量
  language TEXT DEFAULT '',                  -- 主要编程语言
  forks INTEGER DEFAULT 0,                   -- Fork 数
  url TEXT NOT NULL,                         -- GitHub 仓库链接
  avatar TEXT DEFAULT '',                    -- 仓库所有者头像 URL
  snapshot_date TEXT NOT NULL,               -- 快照日期 YYYY-MM-DD（北京时间）
  period TEXT NOT NULL DEFAULT 'daily',      -- 榜单周期：daily/weekly/monthly
  created_at TEXT DEFAULT (datetime('now')), -- 记录创建时间
  UNIQUE(rank, snapshot_date, period)        -- 同一日期同排名同周期唯一
);

-- 技能榜单索引 - 按日期和周期快速查询
CREATE INDEX IF NOT EXISTS idx_skills_snapshot_date ON skills(snapshot_date);
CREATE INDEX IF NOT EXISTS idx_skills_period ON skills(period);

-- AI 资讯表
CREATE TABLE IF NOT EXISTS news (
  id TEXT PRIMARY KEY,                       -- 唯一标识（URL hash）
  title TEXT NOT NULL,                       -- 标题
  source TEXT NOT NULL,                      -- 来源名称
  summary TEXT DEFAULT '',                   -- 摘要
  url TEXT NOT NULL,                         -- 原文链接
  category TEXT NOT NULL DEFAULT 'news',     -- 分类：news/paper/project
  published_at TEXT,                         -- 发布时间 ISO 8601
  fetched_at TEXT NOT NULL,                  -- 抓取时间 ISO 8601
  created_at TEXT DEFAULT (datetime('now'))  -- 记录创建时间
);

-- 资讯索引 - 按分类查询
CREATE INDEX IF NOT EXISTS idx_news_category ON news(category);
-- 资讯索引 - 按发布时间排序
CREATE INDEX IF NOT EXISTS idx_news_published_at ON news(published_at DESC);

-- 更新日志表
-- 记录每次定时任务/手动触发的执行状态
CREATE TABLE IF NOT EXISTS update_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  status TEXT NOT NULL DEFAULT 'idle',       -- 状态：idle/updating/success/failed
  skills_count INTEGER DEFAULT 0,            -- 本次抓取的技能条数
  news_count INTEGER DEFAULT 0,              -- 本次抓取的资讯条数
  error_message TEXT,                        -- 失败时的错误信息
  started_at TEXT,                           -- 任务开始时间
  finished_at TEXT,                          -- 任务完成时间
  created_at TEXT DEFAULT (datetime('now'))  -- 记录创建时间
);

-- 更新日志索引 - 按时间倒序查询最新状态
CREATE INDEX IF NOT EXISTS idx_update_log_created_at ON update_log(created_at DESC);
