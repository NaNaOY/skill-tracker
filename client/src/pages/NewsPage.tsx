/**
 * AI 资讯页
 * 渲染 CategorySelect 下拉筛选 + NewsList，支持 URL query 分类参数
 * 监听全局数据更新事件，自动刷新
 */
import { useState, useEffect } from 'react';
import { Box, Typography, Button, Snackbar, Alert } from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';
import CategorySelect from '../components/Common/CategorySelect';
import NewsList from '../components/News/NewsList';
import PageBanner from '../components/Common/PageBanner';
import { useSearchParams } from 'react-router-dom';
import { triggerNewsUpdate } from '../api/client';
import type { NewsCategory } from '../types';

// 合法的分类值
const validCategories: NewsCategory[] = ['all', 'news', 'paper'];

export default function NewsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [refreshKey, setRefreshKey] = useState(0);
  const [updating, setUpdating] = useState(false);
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' | 'info' }>({
    open: false,
    message: '',
    severity: 'info',
  });

  // 从 URL 获取分类参数，验证合法性
  const urlCategory = searchParams.get('category') as NewsCategory;
  const initialCategory: NewsCategory = validCategories.includes(urlCategory)
    ? urlCategory
    : 'all';

  const [category, setCategory] = useState<NewsCategory>(initialCategory);

  // 分类切换时更新 URL
  const handleCategoryChange = (newCategory: NewsCategory) => {
    setCategory(newCategory);
    setSearchParams(newCategory === 'all' ? {} : { category: newCategory });
  };

  // URL 参数变化时同步状态
  useEffect(() => {
    const urlCat = searchParams.get('category') as NewsCategory;
    if (validCategories.includes(urlCat) && urlCat !== category) {
      setCategory(urlCat);
    } else if (!urlCat && category !== 'all') {
      setCategory('all');
    }
  }, [searchParams]); // eslint-disable-line react-hooks/exhaustive-deps

  // 监听全局数据更新事件（各页面刷新按钮成功后触发）
  useEffect(() => {
    const handleDataUpdated = () => {
      setRefreshKey((k) => k + 1);
    };
    window.addEventListener('app:data-updated', handleDataUpdated);
    return () => window.removeEventListener('app:data-updated', handleDataUpdated);
  }, []);

  // 刷新资讯：只触发 AI 资讯更新
  const handleRefresh = async () => {
    if (updating) return;
    setUpdating(true);
    setSnackbar({ open: true, message: '正在刷新 AI 资讯，请稍候...', severity: 'info' });

    try {
      const res = await triggerNewsUpdate();
      if (res.code === 200) {
        setSnackbar({ open: true, message: 'AI 资讯刷新成功', severity: 'success' });
        window.dispatchEvent(new CustomEvent('app:data-updated'));
      } else if (res.code === 409) {
        setSnackbar({ open: true, message: '更新任务正在执行中，请稍后再试', severity: 'info' });
      } else {
        setSnackbar({ open: true, message: res.message || '刷新失败', severity: 'error' });
      }
    } catch (err: any) {
      setSnackbar({ open: true, message: err.message || '网络错误，刷新失败', severity: 'error' });
    } finally {
      setUpdating(false);
    }
  };

  return (
    <Box className="fade-in">
      {/* 顶部 Banner */}
      <PageBanner
        image="/images/bg-2.jpg"
        emoji="📰"
        title="AI 资讯"
        subtitle="聚合 Hacker News、arXiv、机器之心等多源 AI 资讯，追踪领域最新动态"
      />

      {/* 刷新按钮 + 分类筛选下拉 */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, gap: 2, flexWrap: 'wrap' }}>
        <CategorySelect<NewsCategory>
          label="分类"
          value={category}
          options={[
            { value: 'all', label: '全部', icon: '🌟' },
            { value: 'news', label: '新闻', icon: '📰' },
            { value: 'paper', label: '论文', icon: '📄' },
          ]}
          onChange={handleCategoryChange}
        />
        <Button
          variant="outlined"
          size="small"
          startIcon={
            <RefreshIcon
              sx={{
                animation: updating ? 'spin 1s linear infinite' : 'none',
                '@keyframes spin': {
                  '0%': { transform: 'rotate(0deg)' },
                  '100%': { transform: 'rotate(360deg)' },
                },
              }}
            />
          }
          onClick={handleRefresh}
          disabled={updating}
          sx={{
            color: 'text.secondary',
            borderColor: 'rgba(232, 154, 45, 0.3)',
            '&:hover': {
              color: 'primary.main',
              borderColor: 'primary.main',
              bgcolor: 'rgba(244, 201, 93, 0.18)',
            },
          }}
        >
          {updating ? '更新中' : '刷新资讯'}
        </Button>
      </Box>

      {/* 资讯列表 - key 变化时重新挂载刷新 */}
      <NewsList key={refreshKey} category={category} limit={10} />

      <Snackbar
        open={snackbar.open}
        autoHideDuration={updating ? null : 4000}
        onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
          severity={snackbar.severity}
          variant="filled"
          sx={{ width: '100%', alignItems: 'center' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
