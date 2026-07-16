/**
 * GitHub 榜单页
 * 渲染榜单周期切换Tab + SkillList，支持 URL query 日期参数
 * 监听全局数据更新事件，自动刷新
 */
import { useState, useEffect } from 'react';
import { Box, Typography, Tabs, Tab, Button, Snackbar, Alert } from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';
import SkillList from '../components/Skills/SkillList';
import PageBanner from '../components/Common/PageBanner';
import { useSearchParams } from 'react-router-dom';
import { triggerSkillsUpdate } from '../api/client';
import type { SkillPeriod } from '../types';

// 榜单周期配置（顺序：总榜 → 月榜 → 周榜）
const periodConfig: { value: SkillPeriod; label: string; desc: string }[] = [
  { value: 'daily', label: '总榜', desc: '按全站 Star 总数排名，展示 GitHub 上最受欢迎的项目' },
  { value: 'monthly', label: '月榜', desc: '按本月 Star 增长排名，发现本月上升最快的项目' },
  { value: 'weekly', label: '周榜', desc: '按本周 Star 增长排名，追踪本周最热门的项目' },
];

export default function SkillsPage() {
  const [searchParams] = useSearchParams();
  const dateFromUrl = searchParams.get('date') || undefined;
  const [period, setPeriod] = useState<SkillPeriod>('daily');
  const [refreshKey, setRefreshKey] = useState(0);
  const [updating, setUpdating] = useState(false);
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' | 'info' }>({
    open: false,
    message: '',
    severity: 'info',
  });

  // 监听全局数据更新事件（各页面刷新按钮成功后触发）
  useEffect(() => {
    const handleDataUpdated = () => {
      setRefreshKey((k) => k + 1);
    };
    window.addEventListener('app:data-updated', handleDataUpdated);
    return () => window.removeEventListener('app:data-updated', handleDataUpdated);
  }, []);

  // 刷新榜单：只触发 GitHub 榜单更新
  const handleRefresh = async () => {
    if (updating) return;
    setUpdating(true);
    setSnackbar({ open: true, message: '正在刷新榜单，请稍候...', severity: 'info' });

    try {
      const res = await triggerSkillsUpdate();
      if (res.code === 200) {
        setSnackbar({ open: true, message: '榜单刷新成功', severity: 'success' });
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

  // 处理 Tab 切换
  const handlePeriodChange = (_event: React.SyntheticEvent, newValue: SkillPeriod) => {
    setPeriod(newValue);
  };

  // 当前周期描述
  const currentPeriod = periodConfig.find((p) => p.value === period);

  return (
    <Box className="fade-in">
      {/* 顶部 Banner */}
      <PageBanner
        image="/images/bg-1.jpg"
        emoji="🔥"
        title="GitHub 热门技能榜"
        subtitle="每日自动抓取 GitHub Trending 榜单，追踪最受开发者关注的项目"
      />

      {/* 刷新按钮 */}
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2 }}>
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
          {updating ? '更新中' : '刷新榜单'}
        </Button>
      </Box>

      {/* 榜单周期切换 Tab */}
      <Tabs
        value={period}
        onChange={handlePeriodChange}
        sx={{
          mb: 2,
          borderBottom: 1,
          borderColor: 'divider',
          '& .MuiTab-root': {
            fontWeight: 600,
            fontSize: '0.95rem',
            minWidth: 80,
          },
        }}
      >
        {periodConfig.map((p) => (
          <Tab key={p.value} value={p.value} label={p.label} />
        ))}
      </Tabs>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        {currentPeriod?.desc}
      </Typography>

      {/* 技能列表 - key 变化时重新挂载刷新 */}
      <SkillList key={`${refreshKey}-${period}`} initialDate={dateFromUrl} period={period} />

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
