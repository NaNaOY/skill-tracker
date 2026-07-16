/**
 * TypeScript 类型定义
 * 覆盖所有 API 数据结构
 */

// ===== 资讯分类枚举 =====
export type NewsCategory = 'news' | 'paper' | 'project' | 'all';

// ===== 榜单周期枚举 =====
export type SkillPeriod = 'daily' | 'weekly' | 'monthly';

// ===== 更新状态枚举 =====
export type UpdateState = 'idle' | 'updating' | 'success' | 'failed';

// ===== 统一 API 响应格式 =====
export interface ApiResponse<T> {
  code: number;
  data: T;
  message: string;
}

// ===== GitHub 技能榜单项 =====
export interface SkillItem {
  rank: number;          // 排名 1-10
  repoName: string;      // 仓库名称 owner/repo
  description: string;   // 仓库简介
  stars: number;         // 总 Star 数
  starsToday: number;    // 当日 Star 增长量
  language: string;      // 主要编程语言
  forks: number;         // Fork 数
  url: string;           // GitHub 仓库链接
  avatar: string;        // 仓库所有者头像 URL
  snapshotDate: string;  // 快照日期 YYYY-MM-DD（北京时间）
  period?: SkillPeriod;  // 榜单周期：daily/weekly/monthly
}

// ===== AI 资讯项 =====
export interface NewsItem {
  id: string;            // 唯一标识（URL hash）
  title: string;         // 标题
  source: string;        // 来源名称
  summary: string;       // 摘要
  url: string;           // 原文链接
  category: NewsCategory; // 分类
  publishedAt: string;   // 发布时间 ISO 8601
  fetchedAt: string;     // 抓取时间 ISO 8601
}

// ===== 资讯列表响应 =====
export interface NewsListResponse {
  items: NewsItem[];
  total: number;
  page: number;
}

// ===== 更新状态 =====
export interface UpdateStatus {
  lastUpdate: string | null;   // 最后更新时间 ISO 8601
  status: UpdateState;         // 状态
  skillsCount: number;         // 当前技能条数
  newsCount: number;           // 当前资讯条数
  nextUpdate: string | null;   // 下次更新时间 ISO 8601
  errorMessage: string | null; // 失败时的错误信息
}

// ===== 资讯分类项 =====
export interface NewsCategoryItem {
  id: string;
  label: string;
  count: number;
}
