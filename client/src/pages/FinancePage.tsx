/**
 * 金融资讯页
 * 展示东财全球资讯 7×24 滚动财经快讯
 * 每小时自动更新，支持手动刷新
 * 监听全局数据更新事件，自动刷新
 */
import { useState, useEffect, useCallback, useMemo } from 'react';
import { Box, Typography, Skeleton, Alert, Button } from '@mui/material';
import NewsCard from '../components/News/NewsCard';
import PageBanner from '../components/Common/PageBanner';
import CategorySelect from '../components/Common/CategorySelect';
import { getFinanceNews, triggerFinanceUpdate } from '../api/client';
import type { NewsItem } from '../types';

type SortMode = 'desc' | 'asc';

export default function FinancePage() {
  const [news, setNews] = useState<NewsItem[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [sortMode, setSortMode] = useState<SortMode>('desc');

  const LIMIT = 15;

  // 根据排序模式下渲染列表（纯前端排序，不依赖后端参数）
  const sortedNews = useMemo(() => {
    const copy = [...news];
    copy.sort((a, b) => {
      const ta = new Date(a.publishedAt).getTime();
      const tb = new Date(b.publishedAt).getTime();
      return sortMode === 'desc' ? tb - ta : ta - tb;
    });
    return copy;
  }, [news, sortMode]);

  // 获取金融资讯
  const fetchNews = useCallback(async (pageNum: number, append: boolean) => {
    if (pageNum === 1) {
      setLoading(true);
    } else {
      setLoadingMore(true);
    }
    setError(null);

    try {
      const res = await getFinanceNews({ page: pageNum, limit: LIMIT });
      if (res.code === 200) {
        const items = res.data.items;
        setNews(append ? [...news, ...items] : items);
        setTotal(res.data.total);
        setPage(pageNum);
      } else {
        setError(res.message || '获取数据失败');
      }
    } catch (err: any) {
      setError(err.message || '网络请求失败');
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, [news]);

  // 初始加载
  useEffect(() => {
    fetchNews(1, false);
  }, [refreshKey]);

  // 监听全局数据更新事件
  useEffect(() => {
    const handleDataUpdated = () => {
      setRefreshKey((k) => k + 1);
    };
    window.addEventListener('app:data-updated', handleDataUpdated);
    return () => window.removeEventListener('app:data-updated', handleDataUpdated);
  }, []);

  // 手动触发金融资讯更新
  const handleFinanceUpdate = async () => {
    if (updating) return;
    setUpdating(true);
    try {
      await triggerFinanceUpdate();
      setRefreshKey((k) => k + 1);
    } catch (err: any) {
      setError(err.message || '更新失败');
    } finally {
      setUpdating(false);
    }
  };

  // 加载更多
  const handleLoadMore = () => {
    fetchNews(page + 1, true);
  };

  const hasMore = news.length < total;

  return (
    <Box className="fade-in">
      {/* 顶部 Banner */}
      <PageBanner
        image="/images/bg-3.jpg"
        emoji="💹"
        title="金融资讯"
        subtitle="东方财富 7×24 全球财经快讯，每小时自动更新"
      />

      {/* 排序下拉 + 手动更新按钮 */}
      <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
        <CategorySelect<SortMode>
          label="排序"
          value={sortMode}
          options={[
            { value: 'desc', label: '最新优先', icon: '🔥' },
            { value: 'asc', label: '最早优先', icon: '🕊️' },
          ]}
          onChange={(v) => setSortMode(v)}
        />
        <Button
          variant="outlined"
          size="small"
          onClick={handleFinanceUpdate}
          disabled={updating}
          sx={{
            color: 'text.secondary',
            borderColor: 'rgba(232, 154, 45, 0.3)',
            '&:hover': {
              color: 'primary.dark',
              borderColor: 'primary.dark',
            },
          }}
        >
          {updating ? '更新中...' : '刷新金融资讯'}
        </Button>
      </Box>

      {/* 加载骨架屏 */}
      {loading && (
        <Box>
          {[1, 2, 3, 4, 5].map((i) => (
            <Skeleton
              key={i}
              variant="rounded"
              height={100}
              sx={{ mb: 2, bgcolor: 'rgba(30, 42, 63, 0.5)' }}
            />
          ))}
        </Box>
      )}

      {/* 错误状态 */}
      {error && !loading && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {/* 空状态 */}
      {!loading && !error && sortedNews.length === 0 && (
        <Box sx={{ textAlign: 'center', py: 6, color: 'text.secondary' }}>
          <Box
            component="img"
            src="/images/elem-6.jpg"
            alt=""
            sx={{
              width: 120,
              height: 120,
              objectFit: 'cover',
              borderRadius: '50%',
              border: '3px solid #E8DDC4',
              mb: 2,
              opacity: 0.85,
            }}
          />
          <Typography variant="h6" sx={{ mb: 1 }}>
            暂无金融资讯
          </Typography>
          <Typography variant="body2">
            请等待下次自动更新或点击"刷新金融资讯"
          </Typography>
        </Box>
      )}

      {/* 资讯列表 */}
      {!loading && !error && sortedNews.length > 0 && (
        <Box>
          {sortedNews.map((item) => (
            <NewsCard key={item.id} item={item} />
          ))}

          {/* 加载更多 */}
          {hasMore && (
            <Box sx={{ textAlign: 'center', mt: 3, mb: 2 }}>
              <Button
                variant="outlined"
                onClick={handleLoadMore}
                disabled={loadingMore}
                sx={{ color: 'text.secondary', borderColor: 'rgba(232, 154, 45, 0.3)' }}
              >
                {loadingMore ? '加载中...' : `加载更多（共 ${total} 条）`}
              </Button>
            </Box>
          )}
        </Box>
      )}
    </Box>
  );
}
