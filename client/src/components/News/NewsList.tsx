/**
 * 资讯列表容器
 * 分页加载（加载更多按钮）+ 骨架屏 + 空状态
 */
import { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Typography,
  Skeleton,
  Button,
  Alert,
  AlertTitle,
} from '@mui/material';
import LoadMoreIcon from '@mui/icons-material/ExpandMore';
import NewsCard from './NewsCard';
import { getNews } from '../../api/client';
import type { NewsItem, NewsCategory } from '../../types';

interface NewsListProps {
  /** 当前分类 */
  category: NewsCategory;
  /** 每页条数 */
  limit?: number;
}

export default function NewsList({ category, limit = 10 }: NewsListProps) {
  const [items, setItems] = useState<NewsItem[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 获取第一页数据
  useEffect(() => {
    setLoading(true);
    setError(null);
    setPage(1);

    getNews({ category, page: 1, limit })
      .then((res) => {
        if (res.code === 200) {
          setItems(res.data.items);
          setTotal(res.data.total);
        } else {
          setError(res.message);
        }
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [category, limit]);

  // 加载更多
  const handleLoadMore = useCallback(async () => {
    const nextPage = page + 1;
    setLoadingMore(true);
    try {
      const res = await getNews({ category, page: nextPage, limit });
      if (res.code === 200) {
        setItems((prev) => [...prev, ...res.data.items]);
        setPage(nextPage);
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoadingMore(false);
    }
  }, [category, page, limit]);

  // 是否还有更多
  const hasMore = items.length < total;

  // 加载骨架屏
  if (loading) {
    return (
      <Box>
        {[1, 2, 3, 4, 5].map((i) => (
          <Skeleton
            key={i}
            variant="rounded"
            height={140}
            sx={{ mb: 2, bgcolor: 'rgba(30, 42, 63, 0.5)' }}
          />
        ))}
      </Box>
    );
  }

  // 错误状态
  if (error) {
    return (
      <Alert severity="error">
        <AlertTitle>加载失败</AlertTitle>
        {error}
      </Alert>
    );
  }

  // 空状态
  if (items.length === 0) {
    return (
      <Box
        sx={{
          textAlign: 'center',
          py: 6,
          color: 'text.secondary',
        }}
      >
        <Box
          component="img"
          src="/images/elem-5.jpg"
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
          暂无资讯
        </Typography>
        <Typography variant="body2">
          当前分类暂无资讯数据，请稍后再试
        </Typography>
      </Box>
    );
  }

  return (
    <Box>
      {/* 资讯列表 */}
      <Box className="fade-in">
        {items.map((item) => (
          <NewsCard key={item.id} item={item} />
        ))}
      </Box>

      {/* 加载更多按钮 */}
      {hasMore && (
        <Box sx={{ textAlign: 'center', py: 3 }}>
          <Button
            variant="outlined"
            startIcon={<LoadMoreIcon />}
            onClick={handleLoadMore}
            disabled={loadingMore}
            sx={{
              borderColor: 'rgba(232, 154, 45, 0.4)',
              color: 'primary.dark',
              '&:hover': {
                borderColor: 'primary.dark',
                bgcolor: 'rgba(244, 201, 93, 0.18)',
              },
            }}
          >
            {loadingMore ? '加载中...' : `加载更多 (共 ${total} 条)`}
          </Button>
        </Box>
      )}

      {/* 已加载全部 */}
      {!hasMore && (
        <Box sx={{ textAlign: 'center', py: 3 }}>
          <Typography variant="body2" color="text.secondary">
            已加载全部 {total} 条资讯
          </Typography>
        </Box>
      )}
    </Box>
  );
}
