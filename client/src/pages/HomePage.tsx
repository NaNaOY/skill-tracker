/**
 * 首页
 * 并行请求 skills + news + status，渲染 HomePreview + 更新状态 + 英雄区
 */
import { useState, useEffect, useCallback } from 'react';
import { Box, Typography, Skeleton, Grid, Card, CardContent, Snackbar, Alert } from '@mui/material';
import HomePreview from '../components/Home/HomePreview';
import Hero from '../components/Home/Hero';
import Reveal from '../components/effects/Reveal';
import CountUp from '../components/effects/CountUp';
import { getSkills, getNews, getUpdateStatus, triggerUpdate } from '../api/client';
import type { SkillItem, NewsItem, UpdateStatus } from '../types';

export default function HomePage() {
  const [skills, setSkills] = useState<SkillItem[]>([]);
  const [news, setNews] = useState<NewsItem[]>([]);
  const [status, setStatus] = useState<UpdateStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' | 'info' }>({
    open: false,
    message: '',
    severity: 'info',
  });

  // 并行请求所有数据
  const fetchAll = useCallback(async () => {
    try {
      const [skillsRes, newsRes, statusRes] = await Promise.all([
        getSkills(),
        getNews({ limit: 3 }),
        getUpdateStatus(),
      ]);

      if (skillsRes.code === 200) setSkills(skillsRes.data);
      if (newsRes.code === 200) setNews(newsRes.data.items);
      if (statusRes.code === 200) setStatus(statusRes.data);
    } catch (err) {
      console.error('首页数据加载失败:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  // 监听全局数据更新事件（各页面刷新按钮成功后触发）
  useEffect(() => {
    const handleDataUpdated = () => {
      fetchAll();
    };
    window.addEventListener('app:data-updated', handleDataUpdated);
    return () => window.removeEventListener('app:data-updated', handleDataUpdated);
  }, [fetchAll]);

  // 首页：立即更新（全量更新技能 + AI 资讯 + 金融资讯）
  const handleUpdate = async () => {
    if (updating) return;
    setUpdating(true);
    setSnackbar({ open: true, message: '正在获取最新数据，请稍候...', severity: 'info' });

    try {
      const res = await triggerUpdate();
      if (res.code === 200) {
        setStatus(res.data);
        setSnackbar({
          open: true,
          message: `更新成功！获取 ${res.data?.skillsCount ?? 0} 条技能 + ${res.data?.newsCount ?? 0} 条资讯`,
          severity: 'success',
        });
        window.dispatchEvent(new CustomEvent('app:data-updated'));
      } else if (res.code === 409) {
        setSnackbar({ open: true, message: '更新任务正在执行中，请稍后再试', severity: 'info' });
      } else {
        setSnackbar({ open: true, message: res.message || '更新失败', severity: 'error' });
      }
    } catch (err: any) {
      setSnackbar({ open: true, message: err.message || '网络错误，更新失败', severity: 'error' });
    } finally {
      setUpdating(false);
      fetchAll();
    }
  };

  return (
    <Box className="fade-in">
      {/* Hero：左侧文案 + 右侧向日葵猫咪插画 */}
      <Hero onUpdate={handleUpdate} updating={updating} />

      {/* 水彩装饰分隔线：两张 elem 小图 + 渐变线 */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, my: 3 }}>
        <Box
          component="img"
          src="/images/elem-1.jpg"
          alt=""
          sx={{ width: 44, height: 44, objectFit: 'cover', borderRadius: '50%', border: '2px solid #E8DDC4', opacity: 0.7 }}
        />
        <Box sx={{ flex: 1, height: 2, background: 'linear-gradient(90deg, transparent, #E8DDC4 20%, #F4C95D 50%, #E8DDC4 80%, transparent)', borderRadius: 1 }} />
        <Box
          component="img"
          src="/images/elem-3.jpg"
          alt=""
          sx={{ width: 44, height: 44, objectFit: 'cover', borderRadius: '50%', border: '2px solid #E8DDC4', opacity: 0.7 }}
        />
      </Box>

      {/* 数据统计卡片 */}
      {status && (
        <Grid container spacing={2} sx={{ mb: 4 }}>
          <Grid item xs={6} md={3}>
            <Reveal>
              <Card>
                <CardContent sx={{ textAlign: 'center', py: 2 }}>
                  <Typography variant="h4" sx={{ color: 'primary.light', fontWeight: 700 }}>
                    <CountUp value={status.skillsCount} />
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    技能条目
                  </Typography>
                </CardContent>
              </Card>
            </Reveal>
          </Grid>
          <Grid item xs={6} md={3}>
            <Reveal delay={80}>
              <Card>
                <CardContent sx={{ textAlign: 'center', py: 2 }}>
                  <Typography variant="h4" sx={{ color: 'secondary.light', fontWeight: 700 }}>
                    <CountUp value={status.newsCount} />
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    资讯条目
                  </Typography>
                </CardContent>
              </Card>
            </Reveal>
          </Grid>
          <Grid item xs={6} md={3}>
            <Reveal delay={160}>
              <Card>
                <CardContent sx={{ textAlign: 'center', py: 2 }}>
                  <Typography variant="h4" sx={{ color: 'success.main', fontWeight: 700 }}>
                    {status.status === 'updating' ? '更新中' : status.status === 'success' ? '正常' : status.status === 'failed' ? '异常' : '待更新'}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    运行状态
                  </Typography>
                </CardContent>
              </Card>
            </Reveal>
          </Grid>
          <Grid item xs={6} md={3}>
            <Reveal delay={240}>
              <Card>
                <CardContent sx={{ textAlign: 'center', py: 2 }}>
                  <Typography variant="h4" sx={{ color: 'warning.main', fontWeight: 700 }}>
                    08:00
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    每日更新
                  </Typography>
                </CardContent>
              </Card>
            </Reveal>
          </Grid>
        </Grid>
      )}

      {/* 加载骨架屏 */}
      {loading ? (
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 3 }}>
          <Skeleton variant="rounded" height={280} sx={{ bgcolor: 'rgba(244, 201, 93, 0.18)' }} />
          <Skeleton variant="rounded" height={280} sx={{ bgcolor: 'rgba(244, 201, 93, 0.18)' }} />
        </Box>
      ) : (
        <HomePreview skills={skills} news={news} />
      )}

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
