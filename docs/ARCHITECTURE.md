# Skill Tracker 系统架构设计文档

> **项目名称**: skill_tracker  
> **项目根目录**: `D:\开发\skill`  
> **版本**: v1.0  
> **日期**: 2025-01  
> **架构师**: 高见远 (Bob)

---

## 目录

- [Part A: 系统设计](#part-a-系统设计)
  - [1. 实现方案与框架选型](#1-实现方案与框架选型)
  - [2. 文件列表](#2-文件列表)
  - [3. 数据结构与接口（类图）](#3-数据结构与接口类图)
  - [4. 程序调用流程（时序图）](#4-程序调用流程时序图)
  - [5. 待明确事项](#5-待明确事项)
- [Part B: 任务分解](#part-b-任务分解)
  - [6. 依赖包列表](#6-依赖包列表)
  - [7. 任务列表](#7-任务列表)
  - [8. 共享知识](#8-共享知识)
  - [9. 任务依赖图](#9-任务依赖图)

---

## Part A: 系统设计

### 1. 实现方案与框架选型

#### 1.1 核心技术挑战

| 挑战 | 说明 | 解决方案 |
|------|------|---------|
| GitHub Trending 无官方 API | GitHub 官方 API 不提供 Trending 排行榜接口 | 使用 `axios` + `cheerio` 爬取 `github.com/trending` 页面，GitHub Search API 作为兜底 |
| 多源 AI 资讯聚合 | 需聚合 Hacker News、arXiv、机器之心等异构数据源 | 统一 `NewsItem` 数据结构 + 策略模式适配各数据源 |
| 北京时间 08:00 定时任务 | 服务器可能运行在不同时区 | 使用 `node-cron` 设置 `0 0 * * *`（UTC 00:00 = 北京 08:00），配置中显式声明时区 |
| 抓取失败重试 | 网络不稳定导致抓取可能失败 | 通用 `retryWithBackoff` 工具函数，指数退避重试 3 次 |
| 榜单快照与历史归档 | 需保留 7 天榜单数据可回溯 | SQLite 按 `snapshot_date` 存储，API 支持日期查询参数 |
| 前后端开发协作 | 前后端分离开发需要 API 代理 | Vite `server.proxy` 配置 + 后端 CORS 中间件 |

#### 1.2 技术栈选型

| 层次 | 技术 | 版本 | 选型理由 |
|------|------|------|---------|
| **前端框架** | React | ^18.2.0 | 生态成熟，组件化开发，Hooks 模式简洁 |
| **构建工具** | Vite | ^5.0.0 | 极速 HMR，零配置开箱即用 |
| **UI 组件库** | MUI | ^5.14.0 | 丰富组件，主题定制能力强，响应式 Grid 内置 |
| **CSS 方案** | Tailwind CSS | ^3.4.0 | 原子化 CSS 快速布局，与 MUI 互补 |
| **路由** | React Router | ^6.20.0 | React 生态标准路由方案 |
| **HTTP 请求** | Axios | ^1.6.0 | 拦截器、超时控制、错误处理完善 |
| **图表** | Recharts | ^2.10.0 | React 原生集成，API 简洁 |
| **后端框架** | Express | ^4.18.0 | 轻量、中间件生态丰富、学习成本低 |
| **数据库** | better-sqlite3 | ^9.0.0 | 同步 API 简单可靠，无需独立服务进程 |
| **定时任务** | node-cron | ^3.0.3 | 标准 cron 表达式，支持时区配置 |
| **HTML 解析** | cheerio | ^1.0.0 | jQuery 语法解析 HTML，适合爬取 Trending 页 |
| **RSS 解析** | rss-parser | ^3.13.0 | 解析机器之心 RSS Feed |
| **日志** | winston | ^3.11.0 | 分级日志、文件/控制台双输出 |
| **环境变量** | dotenv | ^16.3.0 | 统一环境变量管理 |

#### 1.3 架构模式

采用 **前后端分离 + BFF (Backend For Frontend)** 架构：

```
┌─────────────────────────────────────────────────────┐
│                    浏览器 (SPA)                      │
│  ┌───────────┐  ┌───────────┐  ┌───────────────┐  │
│  │  首页预览   │  │ 榜单列表页 │  │  资讯流页     │  │
│  └─────┬─────┘  └─────┬─────┘  └───────┬───────┘  │
│        └──────────┬───┴───────────────┘            │
│              Axios API Client                       │
└──────────────────────┬──────────────────────────────┘
                       │ HTTP REST API
┌──────────────────────┴──────────────────────────────┐
│              Express Backend (BFF)                  │
│  ┌─────────┐  ┌──────────┐  ┌──────────────────┐ │
│  │ Routes  │→ │ Services │→ │   SQLite (file)  │ │
│  └─────────┘  └────┬─────┘  └──────────────────┘ │
│                     │                               │
│        ┌────────────┼────────────┐                 │
│   ┌────┴────┐ ┌────┴────┐ ┌────┴─────┐            │
│   │GitHub   │ │News     │ │Scheduler│            │
│   │Scraper  │ │Aggregator│ │(node-cron)│           │
│   └────┬────┘ └────┬────┘ └──────────┘            │
│        │           │                               │
│   ┌────┴────┐ ┌───┴──────┐                       │
│   │GitHub   │ │HN API     │                       │
│   │Trending │ │arXiv API  │                       │
│   │Page     │ │RSS Feeds  │                       │
│   └─────────┘ └──────────┘                       │
└─────────────────────────────────────────────────────┘
```

**关键设计决策**：
1. **生产模式下后端同时提供静态文件服务**（`express.static`），开发模式下 Vite Dev Server 通过 proxy 转发 API 请求。
2. **定时任务在后端进程内运行**（node-cron），无需额外服务。
3. **better-sqlite3 同步 API** 避免回调地狱，单进程场景下性能足够。
4. **数据抓取采用策略模式**，每个数据源一个独立 fetcher 函数，便于扩展和替换。

---

### 2. 文件列表

```
D:\开发\skill\
├── docs/
│   ├── ARCHITECTURE.md          # 本文档
│   ├── sequence-diagram.mermaid # 时序图
│   └── class-diagram.mermaid    # 类图
│
├── server/                       # 后端服务
│   ├── package.json              # 后端依赖声明
│   ├── .env.example              # 环境变量示例
│   └── src/
│       ├── index.js              # 服务入口：Express 初始化 + 路由注册 + 定时任务启动 + 静态文件服务
│       ├── config/
│       │   └── index.js          # 配置中心：端口、时区、保留天数、数据源 URL 等
│       ├── db/
│       │   ├── schema.sql        # SQLite 建表语句
│       │   └── index.js          # 数据库连接 + 通用查询封装
│       ├── routes/
│       │   ├── skills.js         # GET /api/skills, GET /api/skills/dates
│       │   ├── news.js           # GET /api/news, GET /api/news/categories
│       │   └── status.js        # GET /api/status, POST /api/update
│       ├── services/
│       │   ├── githubService.js # GitHub Trending 爬取 + GitHub API 查询
│       │   ├── newsService.js   # 多源 AI 资讯聚合（HN/arXiv/RSS）
│       │   └── scheduler.js     # node-cron 定时任务 + 手动触发 + 重试编排
│       └── utils/
│           ├── logger.js         # winston 日志配置
│           └── retry.js          # 通用指数退避重试函数
│
├── client/                       # 前端 SPA
│   ├── package.json              # 前端依赖声明
│   ├── vite.config.ts            # Vite 配置（含 API proxy）
│   ├── tsconfig.json             # TypeScript 配置
│   ├── tailwind.config.js        # Tailwind CSS 配置
│   ├── postcss.config.js         # PostCSS 配置
│   ├── index.html                # HTML 模板
│   └── src/
│       ├── main.tsx              # React 入口
│       ├── App.tsx               # 根组件 + 路由配置
│       ├── styles/
│       │   └── global.css        # 全局样式 + Tailwind 指令
│       ├── types/
│       │   └── index.ts          # TypeScript 类型定义
│       ├── api/
│       │   └── client.ts         # API 请求封装（axios 实例 + 接口函数）
│       ├── components/
│       │   ├── Layout/
│       │   │   ├── Navbar.tsx        # 顶部导航栏（Logo + 菜单 + 更新时间）
│       │   │   ├── Layout.tsx        # 页面布局壳（Navbar + Outlet + Footer）
│       │   │   └── UpdateStatus.tsx # 更新状态指示器（Badge 图标）
│       │   ├── Skills/
│       │   │   ├── SkillCard.tsx     # 单条技能卡片
│       │   │   ├── SkillList.tsx     # 榜单列表容器（含日期选择 + 加载态）
│       │   │   └── SkillMetrics.tsx  # 辅助指标可视化（Star 增长柱状图）
│       │   ├── News/
│       │   │   ├── NewsCard.tsx      # 单条资讯卡片
│       │   │   ├── NewsList.tsx      # 资讯列表容器（分页 + 加载态）
│       │   │   └── CategoryTabs.tsx  # 分类筛选 Tab
│       │   └── Home/
│       │       └── HomePreview.tsx  # 首页预览卡片（Top3 技能 + 最新3条资讯）
│       └── pages/
│           ├── HomePage.tsx      # 首页
│           ├── SkillsPage.tsx    # GitHub 榜单页
│           └── NewsPage.tsx      # AI 资讯页
│
└── README.md                    # 项目说明文档
```

**文件统计**：后端 13 个文件，前端 21 个文件，文档 3 个，共 37 个文件。

---

### 3. 数据结构与接口（类图）

#### 3.1 类图

> 完整 Mermaid 源码见 `docs/class-diagram.mermaid`

```mermaid
classDiagram
    class SkillItem {
        +number rank
        +string repoName
        +string description
        +number stars
        +number starsToday
        +string language
        +number forks
        +string url
        +string avatar
        +string snapshotDate
    }

    class NewsItem {
        +string id
        +string title
        +string source
        +string summary
        +string url
        +NewsCategory category
        +string publishedAt
        +string fetchedAt
    }

    class UpdateStatus {
        +string lastUpdate
        +UpdateState status
        +number skillsCount
        +number newsCount
        +string nextUpdate
        +string errorMessage
    }

    class ApiResponse~T~ {
        +number code
        +T data
        +string message
    }

    class Database {
        -Database dbInstance
        +getSkills(date: string) SkillItem[]
        +saveSkills(items: SkillItem[], date: string) void
        +getAvailableDates() string[]
        +getNews(category: string, page: number, limit: number) NewsItem[]
        +saveNews(items: NewsItem[]) void
        +getLatestStatus() UpdateStatus
        +saveUpdateLog(log: UpdateLog) void
        +cleanOldData() void
    }

    class GitHubService {
        -axios http
        -cheerio parser
        +fetchTrending() SkillItem[]
        -parseTrendingPage(html: string) SkillItem[]
        +fetchRepoDetail(repoName: string) RepoDetail
    }

    class NewsService {
        -axios http
        -rssParser rss
        +fetchAllNews() NewsItem[]
        +fetchHackerNews() NewsItem[]
        +fetchArxiv() NewsItem[]
        +fetchRSSFeeds() NewsItem[]
        -deduplicate(items: NewsItem[]) NewsItem[]
        -sortByDate(items: NewsItem[]) NewsItem[]
    }

    class Scheduler {
        -CronJob job
        -GitHubService githubService
        -NewsService newsService
        -Database db
        +start() void
        +runUpdateJob() Promise~void~
        +triggerManualUpdate() Promise~UpdateStatus~
    }

    class SkillRouter {
        +GET /api/skills
        +GET /api/skills/dates
    }

    class NewsRouter {
        +GET /api/news
        +GET /api/news/categories
    }

    class StatusRouter {
        +GET /api/status
        +POST /api/update
    }

    class ApiClient {
        -axios instance
        +getSkills(date?: string) Promise~ApiResponse~
        +getSkillDates() Promise~ApiResponse~
        +getNews(params) Promise~ApiResponse~
        +getNewsCategories() Promise~ApiResponse~
        +getUpdateStatus() Promise~ApiResponse~
        +triggerUpdate() Promise~ApiResponse~
    }

    Database --> SkillItem : 存储/查询
    Database --> NewsItem : 存储/查询
    Database --> UpdateStatus : 记录状态
    Scheduler --> GitHubService : 调用抓取
    Scheduler --> NewsService : 调用抓取
    Scheduler --> Database : 写入数据
    SkillRouter --> Database : 读取
    NewsRouter --> Database : 读取
    StatusRouter --> Scheduler : 手动触发
    StatusRouter --> Database : 读取状态
```

#### 3.2 核心数据结构详解

**SkillItem（GitHub 技能榜单项）**

| 字段 | 类型 | 说明 |
|------|------|------|
| `rank` | `number` | 排名 1-10 |
| `repoName` | `string` | 仓库名称，格式 `owner/repo` |
| `description` | `string` | 仓库简介 |
| `stars` | `number` | 总 Star 数 |
| `starsToday` | `number` | 当日 Star 增长量（排名依据） |
| `language` | `string` | 主要编程语言 |
| `forks` | `number` | Fork 数 |
| `url` | `string` | GitHub 仓库链接 |
| `avatar` | `string` | 仓库所有者头像 URL |
| `snapshotDate` | `string` | 快照日期 `YYYY-MM-DD`（北京时间） |

**NewsItem（AI 资讯项）**

| 字段 | 类型 | 说明 |
|------|------|------|
| `id` | `string` | 唯一标识（URL hash） |
| `title` | `string` | 标题 |
| `source` | `string` | 来源名称（`Hacker News` / `arXiv` / `机器之心` / `GitHub`） |
| `summary` | `string` | 摘要（截断 200 字） |
| `url` | `string` | 原文链接 |
| `category` | `NewsCategory` | 分类：`news` / `paper` / `project` |
| `publishedAt` | `string` | 发布时间 ISO 8601 |
| `fetchedAt` | `string` | 抓取时间 ISO 8601 |

**UpdateStatus（更新状态）**

| 字段 | 类型 | 说明 |
|------|------|------|
| `lastUpdate` | `string` | 最后更新时间 ISO 8601 |
| `status` | `UpdateState` | 状态：`idle` / `updating` / `success` / `failed` |
| `skillsCount` | `number` | 当前技能条数 |
| `newsCount` | `number` | 当前资讯条数 |
| `nextUpdate` | `string` | 下次更新时间 ISO 8601 |
| `errorMessage` | `string?` | 失败时的错误信息 |

**ApiResponse\<T\>（统一响应格式）**

```json
{
  "code": 200,
  "data": { /* T 类型数据 */ },
  "message": "success"
}
```

#### 3.3 后端 API 接口定义

| 方法 | 路径 | 说明 | 查询参数 | 响应 data 类型 |
|------|------|------|---------|---------------|
| GET | `/api/skills` | 获取技能榜单 | `date` (可选, `YYYY-MM-DD`，默认今天) | `SkillItem[]` |
| GET | `/api/skills/dates` | 获取可用历史日期 | - | `string[]`（最多 7 天） |
| GET | `/api/news` | 获取 AI 资讯列表 | `category` (可选: `news`/`paper`/`project`/`all`)，`page` (默认 1)，`limit` (默认 20) | `{ items: NewsItem[], total: number, page: number }` |
| GET | `/api/news/categories` | 获取资讯分类列表 | - | `{ id: string, label: string, count: number }[]` |
| GET | `/api/status` | 获取更新状态 | - | `UpdateStatus` |
| POST | `/api/update` | 手动触发更新 | - | `UpdateStatus` |

---

### 4. 程序调用流程（时序图）

#### 4.1 定时更新流程

> 完整 Mermaid 源码见 `docs/sequence-diagram.mermaid`

```mermaid
sequenceDiagram
    participant Cron as node-cron
    participant Sched as Scheduler
    participant GH as GitHubService
    participant News as NewsService
    participant DB as Database
    participant Log as Logger

    Cron->>Sched: 触发 08:00 (UTC 00:00) 定时任务
    Sched->>DB: saveUpdateLog(status="updating")
    Sched->>Log: info("开始定时更新任务")

    rect rgb(255, 245, 230)
        Note over Sched,GH: 步骤1: 抓取 GitHub Trending
        Sched->>GH: fetchTrending()
        GH->>GH: 请求 github.com/trending?since=daily
        GH->>GH: cheerio 解析 HTML
        alt 解析成功
            GH-->>Sched: SkillItem[] (10条)
        else 解析失败
            GH->>GH: retryWithBackoff (最多3次)
            GH-->>Sched: SkillItem[] 或 Error
        end
    end

    rect rgb(230, 245, 255)
        Note over Sched,News: 步骤2: 聚合 AI 资讯
        Sched->>News: fetchAllNews()
        par 并行抓取多源
            News->>News: fetchHackerNews() → HN Algolia API
        and
            News->>News: fetchArxiv() → arXiv API
        and
            News->>News: fetchRSSFeeds() → RSS Parser
        end
        News->>News: deduplicate() 去重
        News->>News: sortByDate() 排序
        News-->>Sched: NewsItem[] (20-30条)
    end

    rect rgb(230, 255, 230)
        Note over Sched,DB: 步骤3: 写入数据库
        Sched->>DB: saveSkills(items, today)
        Sched->>DB: saveNews(items)
        Sched->>DB: cleanOldData() (skills>7天, news>30天)
        Sched->>DB: saveUpdateLog(status="success", counts...)
        Sched->>Log: info("更新完成: skills=10, news=25")
    end

    alt 全部失败
        Sched->>DB: saveUpdateLog(status="failed", error)
        Sched->>Log: error("更新失败: " + errorMessage)
    end
```

#### 4.2 前端请求流程

```mermaid
sequenceDiagram
    participant User as 用户浏览器
    participant Router as React Router
    participant Page as Page组件
    participant Client as ApiClient
    participant API as Express Backend
    participant DB as SQLite

    User->>Router: 访问 /skills
    Router->>Page: 渲染 SkillsPage
    Page->>Page: useState(initialLoading=true)

    Page->>Client: getSkills(date)
    Client->>API: GET /api/skills?date=2025-01-15
    API->>DB: getSkills("2025-01-15")
    DB-->>API: SkillItem[]
    API-->>Client: { code:200, data:SkillItem[], message:"success" }

    alt 请求成功
        Client-->>Page: ApiResponse<SkillItem[]>
        Page->>Page: setState(loading=false, data=items)
        Page->>User: 渲染 SkillList → SkillCard × 10
    else 请求失败
        Client-->>Page: Error
        Page->>Page: setState(loading=false, error)
        Page->>User: 渲染错误提示 + 重试按钮
    end

    User->>Router: 切换日期 → /skills?date=2025-01-14
    Router->>Page: 重新渲染 SkillsPage
    Note over Page,Client: 同上流程，date 参数变化
```

#### 4.3 首页加载流程

```mermaid
sequenceDiagram
    participant User as 用户
    participant Home as HomePage
    participant Client as ApiClient
    participant API as Express

    User->>Home: 访问首页
    Home->>Client: 并行请求 getSkills() + getNews(limit=3) + getUpdateStatus()

    par 并行 API 请求
        Client->>API: GET /api/skills
        API-->>Client: SkillItem[]
    and
        Client->>API: GET /api/news?limit=3
        API-->>Client: NewsItem[]
    and
        Client->>API: GET /api/status
        API-->>Client: UpdateStatus
    end

    Home->>Home: setState({ skills, news, status })
    Home->>User: 渲染 HomePreview (Top3技能 + 最新3条资讯 + 更新状态)
```

---

### 5. 待明确事项

| # | 待确认项 | 当前假设 | 影响范围 |
|---|---------|---------|---------|
| 1 | GitHub Token 是否已准备好 | 假设有 Token，放在 `.env` 的 `GITHUB_TOKEN` | `githubService.js` API 兜底请求 |
| 2 | 机器之心 RSS 是否可正常访问 | 假设 `https://www.jiqizhixin.com/rss` 可用，如不可用则跳过该源 | `newsService.js` |
| 3 | 部署服务器时区 | 假设服务器为 UTC 时区，cron 表达式 `0 0 * * *` | `scheduler.js` |
| 4 | 首次启动无数据时的展示 | 首次启动时自动触发一次抓取，期间展示骨架屏 | `index.js` 启动逻辑 + 前端加载态 |
| 5 | GitHub Trending 页面结构变更 | 假设当前页面结构不变，如变更需更新 cheerio 选择器 | `githubService.js` |
| 6 | 资讯分类映射规则 | HN→news, arXiv→paper, GitHub Trending→project, RSS→news | `newsService.js` |

---

## Part B: 任务分解

### 6. 依赖包列表

#### 6.1 前端依赖（`client/package.json`）

```json
{
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-router-dom": "^6.20.0",
    "@mui/material": "^5.14.0",
    "@mui/icons-material": "^5.14.0",
    "@emotion/react": "^11.11.0",
    "@emotion/styled": "^11.11.0",
    "axios": "^1.6.0",
    "recharts": "^2.10.0",
    "dayjs": "^1.11.10"
  },
  "devDependencies": {
    "@types/react": "^18.2.0",
    "@types/react-dom": "^18.2.0",
    "@vitejs/plugin-react": "^4.2.0",
    "typescript": "^5.3.0",
    "vite": "^5.0.0",
    "tailwindcss": "^3.4.0",
    "postcss": "^8.4.0",
    "autoprefixer": "^10.4.0"
  }
}
```

#### 6.2 后端依赖（`server/package.json`）

```json
{
  "dependencies": {
    "express": "^4.18.0",
    "cors": "^2.8.5",
    "better-sqlite3": "^9.0.0",
    "node-cron": "^3.0.3",
    "axios": "^1.6.0",
    "cheerio": "^1.0.0",
    "rss-parser": "^3.13.0",
    "winston": "^3.11.0",
    "dotenv": "^16.3.0",
    "dayjs": "^1.11.10"
  },
  "devDependencies": {
    "nodemon": "^3.0.0"
  }
}
```

---

### 7. 任务列表

#### T01: 项目基础设施（配置 + 入口 + 骨架）

| 属性 | 内容 |
|------|------|
| **任务 ID** | T01 |
| **任务名称** | 项目基础设施搭建 |
| **优先级** | P0 |
| **依赖** | 无 |

**描述**：搭建前后端项目骨架，包含所有配置文件、入口文件和基础目录结构。前后端均可启动（空壳状态）。

**涉及文件（13 个）**：

| 文件 | 说明 |
|------|------|
| `server/package.json` | 后端依赖声明 + scripts |
| `server/.env.example` | 环境变量示例（端口、Token、保留天数等） |
| `server/src/index.js` | Express 服务入口骨架（监听端口 + CORS + 基础路由占位） |
| `client/package.json` | 前端依赖声明 + scripts |
| `client/vite.config.ts` | Vite 配置（含 `/api` proxy 到后端 3001 端口） |
| `client/tsconfig.json` | TypeScript 配置（jsx、paths、strict） |
| `client/tailwind.config.js` | Tailwind 配置（content 路径、扩展科技感配色） |
| `client/postcss.config.js` | PostCSS 配置（tailwind + autoprefixer） |
| `client/index.html` | HTML 模板（meta viewport、root div） |
| `client/src/main.tsx` | React 入口（ReactDOM.createRoot + MUI ThemeProvider） |
| `client/src/App.tsx` | 根组件骨架（BrowserRouter + 基础路由占位） |
| `client/src/styles/global.css` | 全局样式（Tailwind 指令 + 全局 reset） |
| `README.md` | 项目说明（启动命令、目录结构） |

**验收标准**：
- `cd server && npm install && npm run dev` 可启动 Express，访问 `http://localhost:3001/api/health` 返回 `{ code: 200, data: "ok" }`
- `cd client && npm install && npm run dev` 可启动 Vite，访问 `http://localhost:5173` 显示空白页面无报错
- `client/src` 中 API 请求通过 proxy 可到达后端

---

#### T02: 后端核心（数据库 + 数据抓取服务 + API 路由 + 定时任务）

| 属性 | 内容 |
|------|------|
| **任务 ID** | T02 |
| **任务名称** | 后端数据层与服务层实现 |
| **优先级** | P0 |
| **依赖** | T01 |

**描述**：实现完整的后端逻辑，包括 SQLite 数据库初始化、GitHub Trending 爬取、AI 资讯多源聚合、REST API 路由、定时任务调度与重试机制。

**涉及文件（11 个）**：

| 文件 | 说明 |
|------|------|
| `server/src/config/index.js` | 配置中心：读取 `.env`，导出端口、时区、保留天数、数据源 URL、cron 表达式 |
| `server/src/db/schema.sql` | SQLite 建表语句：`skills`、`news`、`update_log` 三张表 |
| `server/src/db/index.js` | 数据库连接 + CRUD 封装：`getSkills`、`saveSkills`、`getAvailableDates`、`getNews`、`saveNews`、`getLatestStatus`、`saveUpdateLog`、`cleanOldData` |
| `server/src/services/githubService.js` | GitHub Trending 爬取：axios 请求页面 → cheerio 解析 → 映射为 `SkillItem[]`；GitHub Search API 兜底 |
| `server/src/services/newsService.js` | 资讯聚合：HN Algolia API + arXiv API + RSS Parser → 去重 + 排序 → `NewsItem[]` |
| `server/src/services/scheduler.js` | 定时任务：node-cron 注册 `0 0 * * *`（UTC 00:00 = 北京 08:00）；`runUpdateJob()` 编排抓取→存储→状态更新；手动触发接口 |
| `server/src/routes/skills.js` | `GET /api/skills`（支持 date 查询）+ `GET /api/skills/dates` |
| `server/src/routes/news.js` | `GET /api/news`（支持 category/page/limit）+ `GET /api/news/categories` |
| `server/src/routes/status.js` | `GET /api/status` + `POST /api/update`（手动触发） |
| `server/src/utils/logger.js` | winston 配置：控制台彩色输出 + 文件日志（`server/logs/app.log`） |
| `server/src/utils/retry.js` | `retryWithBackoff(fn, maxRetries, baseDelay)`：指数退避重试通用函数 |

**同时修改**：
- `server/src/index.js`：注册实际路由、初始化数据库、启动定时任务、首次启动自动抓取

**验收标准**：
- `npm run dev` 启动后自动初始化 SQLite 并创建表
- 首次启动触发一次抓取，日志显示抓取成功
- `GET /api/skills` 返回 10 条 `SkillItem`
- `GET /api/news` 返回 20-30 条 `NewsItem`，支持 category 筛选
- `GET /api/status` 返回正确的更新状态
- `POST /api/update` 可手动触发更新
- 所有 API 响应格式为 `{ code, data, message }`
- 数据自动清理：skills 保留 7 天，news 保留 30 天

---

#### T03: 前端数据层 + 布局组件

| 属性 | 内容 |
|------|------|
| **任务 ID** | T03 |
| **任务名称** | 前端类型定义 + API 客户端 + 布局框架 |
| **优先级** | P0 |
| **依赖** | T01 |

**描述**：建立前端 TypeScript 类型系统、封装 API 请求客户端、实现导航栏和页面布局框架。本任务与 T02 可并行开发，仅依赖 T01 的项目骨架。

**涉及文件（5 个）**：

| 文件 | 说明 |
|------|------|
| `client/src/types/index.ts` | 类型定义：`SkillItem`、`NewsItem`、`UpdateStatus`、`ApiResponse<T>`、`NewsCategory`、`UpdateState` 枚举/联合类型 |
| `client/src/api/client.ts` | axios 实例（baseURL `/api`、超时 10s、响应拦截器）+ 接口函数：`getSkills`、`getSkillDates`、`getNews`、`getNewsCategories`、`getUpdateStatus`、`triggerUpdate` |
| `client/src/components/Layout/Navbar.tsx` | 顶部导航栏：Logo 文字 + 三个导航链接（首页/GitHub榜单/AI资讯）+ 右侧最近更新时间 + 状态 Badge |
| `client/src/components/Layout/Layout.tsx` | 布局壳组件：`<Navbar />` + `<Outlet />` + 页脚，MUI `Container` 居中，最大宽度 `lg` |
| `client/src/components/Layout/UpdateStatus.tsx` | 更新状态指示器：根据 `status` 字段渲染不同颜色 Badge（updating=蓝色脉冲、success=绿色、failed=红色），显示最近更新时间 |

**验收标准**：
- TypeScript 类型完整覆盖所有 API 数据结构
- `ApiClient` 所有函数可正确调用后端 API（需 T02 完成后联调）
- `Navbar` 在桌面端水平排列、移动端汉堡菜单折叠
- `UpdateStatus` 正确显示三种状态
- `Layout` 作为路由父组件，`Outlet` 正确渲染子路由

---

#### T04: 前端功能组件与页面

| 属性 | 内容 |
|------|------|
| **任务 ID** | T04 |
| **任务名称** | 技能榜单 + 资讯流 + 首页组件实现 |
| **优先级** | P0 |
| **依赖** | T03 |

**描述**：实现三个页面的完整 UI 组件，包括 GitHub 技能榜单列表与卡片、AI 资讯卡片流与分类筛选、首页预览卡片，以及辅助指标可视化。

**涉及文件（10 个）**：

| 文件 | 说明 |
|------|------|
| `client/src/components/Skills/SkillCard.tsx` | 单条技能卡片：排名序号（大号醒目字体）+ 仓库名 + 简介 + Star/Fork 统计 + 语言标签 + 跳转链接 |
| `client/src/components/Skills/SkillList.tsx` | 榜单容器：日期选择器（下拉最近7天）+ 加载骨架屏 + SkillCard 列表渲染 + 空状态提示 |
| `client/src/components/Skills/SkillMetrics.tsx` | 辅助指标可视化：Recharts 柱状图展示 Top10 的 `starsToday` 增长量对比 |
| `client/src/components/News/NewsCard.tsx` | 资讯卡片：标题 + 来源标签 + 摘要 + 时间（相对时间显示）+ 原文链接 |
| `client/src/components/News/NewsList.tsx` | 资讯容器：分页加载（加载更多按钮）+ 骨架屏 + 空状态 |
| `client/src/components/News/CategoryTabs.tsx` | 分类 Tab：全部/新闻/论文/项目，Tab 切换时请求对应分类数据 |
| `client/src/components/Home/HomePreview.tsx` | 首页预览：两栏卡片入口（左栏 Top3 技能预览、右栏最新 3 条资讯），点击跳转对应页面 |
| `client/src/pages/HomePage.tsx` | 首页：并行请求 skills+news+status，渲染 HomePreview + 更新状态 |
| `client/src/pages/SkillsPage.tsx` | 榜单页：渲染 SkillList + SkillMetrics，支持 URL query 日期参数 |
| `client/src/pages/NewsPage.tsx` | 资讯页：渲染 CategoryTabs + NewsList，支持 URL query 分类参数 |

**验收标准**：
- 三个页面均可独立渲染，加载态/空态/错误态完整
- `SkillCard` 排名序号醒目（前 3 名特殊配色）
- `SkillMetrics` 柱状图正确渲染 Star 增长数据
- `CategoryTabs` 切换分类时正确请求并更新列表
- `HomePreview` 点击卡片正确导航到对应页面
- 所有组件响应式：移动端单列、桌面端多列
- 所有时间显示为北京时间，相对时间格式（如"2小时前"）

---

#### T05: 路由集成 + 生产配置 + 文档

| 属性 | 内容 |
|------|------|
| **任务 ID** | T05 |
| **任务名称** | 全局集成与收尾 |
| **优先级** | P0 |
| **依赖** | T02, T03, T04 |

**描述**：将所有组件集成到路由系统，配置生产构建与部署，完善文档。确保前后端联调通过、生产构建正常。

**涉及文件（4 个）**：

| 文件 | 说明 |
|------|------|
| `client/src/App.tsx` | **修改**：配置完整路由 — `/` → HomePage，`/skills` → SkillsPage，`/news` → NewsPage，`*` → 重定向到首页；Layout 作为父路由 |
| `client/vite.config.ts` | **修改**：确认 proxy 配置正确；添加 `build.outDir` 指向 `../server/public`（生产构建产物由后端托管） |
| `server/src/index.js` | **修改**：添加 `express.static('public')` 托管前端构建产物；添加生产模式下 SPA fallback（`*` → `index.html`） |
| `README.md` | **修改**：完善启动说明、环境变量配置说明、开发/生产构建命令、目录结构说明、数据源说明 |

**验收标准**：
- 开发模式：`cd server && npm run dev` + `cd client && npm run dev`，前后端联调正常
- 生产模式：`cd client && npm run build` → 产物输出到 `server/public` → `cd server && npm start`，单端口 3001 提供完整服务
- 所有路由可正常访问和切换（含直接访问子路由不 404）
- 移动端视口（375px）和桌面端视口（1920px）下布局正常
- README 完整覆盖启动、配置、部署流程

---

### 8. 共享知识

#### 8.1 编码规范

| 规范 | 说明 |
|------|------|
| **语言** | 前端使用 TypeScript（strict 模式），后端使用 JavaScript（ES Modules，`type: "module"`） |
| **命名** | 变量/函数：camelCase；类/组件/类型：PascalCase；常量：UPPER_SNAKE_CASE；文件名：组件 PascalCase，其余 camelCase |
| **缩进** | 2 空格 |
| **引号** | 单引号 `'` |
| **分号** | 不加分号（前端）/ 加分号（后端，保持 JS 惯例） |
| **注释** | 函数级 JSDoc 注释，复杂逻辑行内注释 |

#### 8.2 API 约定

```
统一响应格式：
{
  "code": 200,       // 200=成功, 400=参数错误, 404=未找到, 500=服务器错误
  "data": T,         // 业务数据，失败时为 null
  "message": "..."   // 描述信息，成功时 "success"
}

错误响应：
{
  "code": 500,
  "data": null,
  "message": "Failed to fetch GitHub trending: timeout"
}
```

#### 8.3 时间约定

- 所有时间存储为 **ISO 8601 UTC** 格式（如 `2025-01-15T00:00:00.000Z`）
- 快照日期 `snapshotDate` 使用北京时间日期字符串 `YYYY-MM-DD`
- 前端展示使用 `dayjs` 配合 `utc` + `timezone` 插件转换为北京时间
- 相对时间显示：`dayjs().fromNow()` 配合中文 locale

#### 8.4 目录结构约定

```
- 前端组件按功能域分组（Skills/News/Home/Layout），不按类型分组
- 每个功能域内：容器组件（List） + 展示组件（Card） + 辅助组件（Metrics/Tabs）
- 页面组件放在 pages/ 下，只负责数据获取和组件编排，不包含复杂 UI 逻辑
- 后端按层次分组：config/ → db/ → services/ → routes/ → utils/
- services 层不直接操作 HTTP 响应，只返回数据；routes 层负责 HTTP 包装
```

#### 8.5 数据源配置

| 数据源 | URL | 抓取方式 | 分类映射 |
|--------|-----|---------|---------|
| GitHub Trending | `https://github.com/trending?since=daily` | HTML 爬取 (cheerio) | - |
| Hacker News | `https://hn.algolia.com/api/v1/search_by_date?query=AI&tags=story` | REST API | `news` |
| arXiv | `http://export.arxiv.org/api/query?search_query=cat:cs.AI&sortBy=submittedDate` | XML API | `paper` |
| 机器之心 | `https://www.jiqizhixin.com/rss` | RSS Feed | `news` |
| GitHub Trending (AI) | `https://github.com/trending?since=daily` (筛选 AI 标签) | HTML 爬取 | `project` |

#### 8.6 环境变量

```env
# server/.env
PORT=3001
GITHUB_TOKEN=ghp_xxxxxxxxxxxx        # GitHub API token（兜底用）
TIMEZONE=Asia/Shanghai
CRON_SCHEDULE=0 0 * * *             # UTC 00:00 = 北京 08:00
SKILLS_RETENTION_DAYS=7
NEWS_RETENTION_DAYS=30
LOG_LEVEL=info
```

---

### 9. 任务依赖图

```mermaid
graph TD
    T01[T01: 项目基础设施<br/>配置+入口+骨架]
    T02[T02: 后端核心<br/>数据库+服务+路由+定时任务]
    T03[T03: 前端数据层+布局<br/>类型+API+导航+布局]
    T04[T04: 前端功能组件+页面<br/>榜单+资讯+首页+可视化]
    T05[T05: 路由集成+生产配置+文档<br/>联调+构建+部署]

    T01 --> T02
    T01 --> T03
    T03 --> T04
    T02 --> T05
    T04 --> T05

    style T01 fill:#4CAF50,color:#fff
    style T02 fill:#2196F3,color:#fff
    style T03 fill:#2196F3,color:#fff
    style T04 fill:#FF9800,color:#fff
    style T05 fill:#9C27B0,color:#fff
```

**关键路径**：T01 → T02 → T05（后端主线）
**并行路径**：T01 → T03 → T04（前端主线，与 T02 并行）
**汇合点**：T05 需要前后端都完成后集成

**建议开发顺序**：
1. 先完成 T01（搭建骨架，验证前后端可启动）
2. T02 和 T03 并行开发（后端工程师做 T02，前端工程师做 T03）
3. T03 完成后开始 T04（前端功能组件）
4. T02 和 T04 都完成后执行 T05（集成联调）

---

> **文档结束** — 工程师寇豆码请按 T01→T02/T03(并行)→T04→T05 顺序实施。
