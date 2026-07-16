# Skill Tracker

> GitHub 热门技能榜 + AI 资讯追踪站

每日自动抓取 GitHub Trending 热门项目和 AI 领域最新资讯（Hacker News、arXiv、机器之心），提供一站式技术趋势追踪平台。

## ✨ 功能特性

- 🔥 **GitHub 热门榜单**：每日自动抓取 GitHub Trending Top 10，支持历史日期回溯（7天）
- 📰 **AI 资讯聚合**：多源聚合 Hacker News、arXiv 论文、机器之心 RSS，统一分类展示
- 📊 **数据可视化**：Star 增长柱状图，直观展示热门项目趋势
- ⏰ **定时自动更新**：北京时间每日 08:00 自动抓取，支持手动触发
- 📱 **响应式设计**：完美适配桌面端和移动端
- 🎨 **科技感 UI**：深色主题 + 蓝紫渐变配色，MUI + Tailwind 双引擎

## 🛠 技术栈

### 前端
| 技术 | 版本 | 用途 |
|------|------|------|
| React | ^18.2.0 | UI 框架 |
| Vite | ^5.0.0 | 构建工具 |
| MUI | ^5.14.0 | UI 组件库 |
| Tailwind CSS | ^3.4.0 | 原子化 CSS |
| React Router | ^6.20.0 | 路由 |
| Axios | ^1.6.0 | HTTP 请求 |
| Recharts | ^2.10.0 | 图表 |
| dayjs | ^1.11.10 | 时间处理 |
| TypeScript | ^5.3.0 | 类型系统 |

### 后端
| 技术 | 版本 | 用途 |
|------|------|------|
| Express | ^4.18.0 | Web 框架 |
| better-sqlite3 | ^11.0.0 | SQLite 数据库 |
| node-cron | ^3.0.3 | 定时任务 |
| axios | ^1.6.0 | HTTP 请求 |
| cheerio | ^1.0.0 | HTML 解析 |
| rss-parser | ^3.13.0 | RSS 解析 |
| winston | ^3.11.0 | 日志 |
| dotenv | ^16.3.0 | 环境变量 |

## 📁 目录结构

```
skill/
├── docs/                        # 架构设计文档
│   └── ARCHITECTURE.md
├── server/                      # 后端服务
│   ├── package.json
│   ├── .env.example             # 环境变量示例
│   ├── logs/                    # 日志文件（运行时生成）
│   ├── public/                  # 前端构建产物（构建时生成）
│   └── src/
│       ├── index.js             # Express 入口
│       ├── config/index.js      # 配置中心
│       ├── db/
│       │   ├── schema.sql       # SQLite 建表
│       │   └── index.js         # 数据库 CRUD 封装
│       ├── services/
│       │   ├── githubService.js # GitHub Trending 爬取
│       │   ├── newsService.js   # AI 资讯聚合
│       │   └── scheduler.js     # 定时任务调度
│       ├── routes/
│       │   ├── skills.js        # 技能榜单 API
│       │   ├── news.js          # 资讯 API
│       │   └── status.js        # 状态 API
│       └── utils/
│           ├── logger.js        # 日志配置
│           └── retry.js         # 重试工具
├── client/                      # 前端 SPA
│   ├── package.json
│   ├── vite.config.ts           # Vite 配置（含 proxy）
│   ├── tsconfig.json
│   ├── tailwind.config.js
│   ├── index.html
│   └── src/
│       ├── main.tsx             # React 入口
│       ├── App.tsx              # 路由配置
│       ├── theme.ts             # MUI 主题
│       ├── styles/global.css    # 全局样式
│       ├── types/index.ts       # TypeScript 类型
│       ├── api/client.ts        # API 客户端
│       ├── components/
│       │   ├── Layout/          # 导航栏 + 布局
│       │   ├── Skills/          # 技能榜单组件
│       │   ├── News/            # 资讯组件
│       │   └── Home/            # 首页组件
│       └── pages/
│           ├── HomePage.tsx
│           ├── SkillsPage.tsx
│           └── NewsPage.tsx
└── README.md
```

## 🚀 快速开始

### ⚡ 一键启动（生产模式，推荐长期使用）

**Windows 用户**：双击项目根目录的 **`start.bat`**，自动完成所有准备并启动服务。

启动后访问：**http://localhost:3001**

更多启动方式（后台运行、注册为服务等）参见 [MAINTENANCE.md](./MAINTENANCE.md)。

### 环境要求

- Node.js >= 18
- npm >= 9

### 手动启动（开发模式）

#### 1. 克隆项目

```bash
git clone <repository-url>
cd skill
```

### 2. 后端配置

```bash
cd server
cp .env.example .env
# 编辑 .env，配置 GitHub Token 等参数（可选）
npm install
```

### 3. 前端配置

```bash
cd client
npm install
```

### 4. 开发模式（前后端分离）

打开两个终端：

**终端 1 - 启动后端：**
```bash
cd server
npm run dev
# 后端运行在 http://localhost:3001
# 首次启动会自动抓取一次数据
```

**终端 2 - 启动前端：**
```bash
cd client
npm run dev
# 前端运行在 http://localhost:5173
# API 请求通过 Vite proxy 代理到后端 3001 端口
```

### 5. 生产模式（单端口部署）

```bash
# 构建前端产物（输出到 server/public）
cd client
npm run build

# 启动后端（同时托管前端）
cd ../server
npm start
# 访问 http://localhost:3001 即可使用完整应用
```

## ⚙️ 环境变量配置

在 `server/.env` 中配置：

| 变量名 | 默认值 | 说明 |
|--------|--------|------|
| `PORT` | `3001` | 服务端口 |
| `GITHUB_TOKEN` | - | GitHub API Token（兜底用，避免速率限制） |
| `TIMEZONE` | `Asia/Shanghai` | 时区 |
| `CRON_SCHEDULE` | `0 0 * * *` | 定时任务 cron 表达式（UTC 00:00 = 北京 08:00） |
| `SKILLS_RETENTION_DAYS` | `7` | 技能数据保留天数 |
| `NEWS_RETENTION_DAYS` | `30` | 资讯数据保留天数 |
| `LOG_LEVEL` | `info` | 日志级别 |

## 📡 API 接口

所有 API 响应格式统一为：
```json
{ "code": 200, "data": {}, "message": "success" }
```

| 方法 | 路径 | 说明 | 查询参数 |
|------|------|------|---------|
| GET | `/api/health` | 健康检查 | - |
| GET | `/api/skills` | 获取技能榜单 | `date` (YYYY-MM-DD，可选) |
| GET | `/api/skills/dates` | 获取可用历史日期 | - |
| GET | `/api/news` | 获取资讯列表 | `category`, `page`, `limit` |
| GET | `/api/news/categories` | 获取资讯分类 | - |
| GET | `/api/status` | 获取更新状态 | - |
| POST | `/api/update` | 手动触发更新 | - |

## 📰 数据源

| 数据源 | 抓取方式 | 分类 |
|--------|---------|------|
| GitHub Trending | HTML 爬取 (cheerio) | - |
| Hacker News | REST API (Algolia) | 新闻 |
| arXiv | XML API | 论文 |
| 机器之心 | RSS Feed | 新闻 |

## 🔄 定时任务

- **更新时间**：每日北京时间 08:00（UTC 00:00）
- **更新内容**：GitHub Trending Top 10 + AI 资讯 20-30 条
- **数据清理**：技能数据保留 7 天，资讯数据保留 30 天
- **首次启动**：自动触发一次数据抓取
- **手动触发**：通过 `POST /api/update` 或前端界面触发

## 📄 License

MIT
