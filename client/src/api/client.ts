/**
 * API 请求客户端
 * axios 实例 + 统一接口函数封装
 * 基础路径 /api，超时 10s，响应拦截器处理统一响应格式
 */
import axios from 'axios';
import type {
  ApiResponse,
  SkillItem,
  NewsItem,
  NewsListResponse,
  NewsCategoryItem,
  UpdateStatus,
  NewsCategory,
  SkillPeriod,
} from '../types';

// 创建 axios 实例
const apiClient = axios.create({
  baseURL: '/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// 响应拦截器 - 统一处理响应格式
apiClient.interceptors.response.use(
  (response) => {
    // 直接返回统一格式的响应体 { code, data, message }
    return response.data;
  },
  (error) => {
    // 网络错误或服务端错误
    console.error('API 请求错误:', error.message);
    return Promise.reject(error);
  }
);

/**
 * 获取技能榜单
 * @param date - 快照日期 YYYY-MM-DD（可选，默认今天）
 * @param period - 榜单周期 daily/weekly/monthly（可选，默认 daily）
 * @returns Promise<ApiResponse<SkillItem[]>>
 */
export async function getSkills(date?: string, period?: SkillPeriod): Promise<ApiResponse<SkillItem[]>> {
  const params: Record<string, string> = {};
  if (date) params.date = date;
  if (period) params.period = period;
  const response = await apiClient.get('/skills', { params });
  return response as unknown as ApiResponse<SkillItem[]>;
}

/**
 * 获取可用历史日期列表
 * @param period - 榜单周期 daily/weekly/monthly（可选，默认 daily）
 * @returns Promise<ApiResponse<string[]>>
 */
export async function getSkillDates(period?: SkillPeriod): Promise<ApiResponse<string[]>> {
  const params: Record<string, string> = {};
  if (period) params.period = period;
  const response = await apiClient.get('/skills/dates', { params });
  return response as unknown as ApiResponse<string[]>;
}

/**
 * 获取资讯列表
 * @param params - { category?, page?, limit? }
 * @returns Promise<ApiResponse<NewsListResponse>>
 */
export async function getNews(params: {
  category?: NewsCategory;
  page?: number;
  limit?: number;
}): Promise<ApiResponse<NewsListResponse>> {
  const response = await apiClient.get('/news', { params });
  return response as unknown as ApiResponse<NewsListResponse>;
}

/**
 * 获取资讯分类列表
 * @returns Promise<ApiResponse<NewsCategoryItem[]>>
 */
export async function getNewsCategories(): Promise<ApiResponse<NewsCategoryItem[]>> {
  const response = await apiClient.get('/news/categories');
  return response as unknown as ApiResponse<NewsCategoryItem[]>;
}

/**
 * 获取更新状态
 * @returns Promise<ApiResponse<UpdateStatus>>
 */
export async function getUpdateStatus(): Promise<ApiResponse<UpdateStatus>> {
  const response = await apiClient.get('/status');
  return response as unknown as ApiResponse<UpdateStatus>;
}

/**
 * 手动触发更新
 * 更新操作需要抓取多个数据源，超时时间设为 120 秒
 * @returns Promise<ApiResponse<UpdateStatus>>
 */
export async function triggerUpdate(): Promise<ApiResponse<UpdateStatus>> {
  const response = await apiClient.post('/update', {}, { timeout: 120000 });
  return response as unknown as ApiResponse<UpdateStatus>;
}

/**
 * 手动触发技能榜单单独更新
 * @returns Promise<ApiResponse<UpdateStatus>>
 */
export async function triggerSkillsUpdate(): Promise<ApiResponse<UpdateStatus>> {
  const response = await apiClient.post('/skills/update', {}, { timeout: 120000 });
  return response as unknown as ApiResponse<UpdateStatus>;
}

/**
 * 手动触发 AI 资讯单独更新
 * @returns Promise<ApiResponse<UpdateStatus>>
 */
export async function triggerNewsUpdate(): Promise<ApiResponse<UpdateStatus>> {
  const response = await apiClient.post('/news/update', {}, { timeout: 120000 });
  return response as unknown as ApiResponse<UpdateStatus>;
}

/**
 * 获取金融资讯列表
 * @param params - { page?, limit? }
 * @returns Promise<ApiResponse<NewsListResponse>>
 */
export async function getFinanceNews(params: {
  page?: number;
  limit?: number;
}): Promise<ApiResponse<NewsListResponse>> {
  const response = await apiClient.get('/finance', { params });
  return response as unknown as ApiResponse<NewsListResponse>;
}

/**
 * 手动触发金融资讯更新
 * @returns Promise<ApiResponse<any>>
 */
export async function triggerFinanceUpdate(): Promise<ApiResponse<any>> {
  const response = await apiClient.post('/finance/update', {}, { timeout: 60000 });
  return response as unknown as ApiResponse<any>;
}

export default {
  getSkills,
  getSkillDates,
  getNews,
  getNewsCategories,
  getUpdateStatus,
  triggerUpdate,
  triggerSkillsUpdate,
  triggerNewsUpdate,
  getFinanceNews,
  triggerFinanceUpdate,
};
