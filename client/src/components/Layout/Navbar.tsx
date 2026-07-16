/**
 * 顶部导航栏
 * Logo 文字 + 导航链接（首页/GitHub榜单/AI资讯/金融资讯）
 * 右侧：最近更新时间 + 状态 Badge
 * 响应式：桌面端水平排列，移动端汉堡菜单折叠
 */
import { useState, useEffect, useCallback } from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  IconButton,
  Box,
  Drawer,
  List,
  ListItem,
  ListItemText,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import { NavLink, useLocation } from 'react-router-dom';
import UpdateStatus from './UpdateStatus';
import { getUpdateStatus } from '../../api/client';
import type { UpdateStatus as UpdateStatusType } from '../../types';

export default function Navbar() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const location = useLocation();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [status, setStatus] = useState<UpdateStatusType | null>(null);

  // 获取更新状态
  const fetchStatus = useCallback(async () => {
    try {
      const res = await getUpdateStatus();
      if (res.code === 200) {
        setStatus(res.data);
      }
    } catch (err) {
      console.error('获取更新状态失败:', err);
    }
  }, []);

  useEffect(() => {
    fetchStatus();
    // 每 30 秒轮询一次状态
    const interval = setInterval(fetchStatus, 30000);
    return () => clearInterval(interval);
  }, [fetchStatus]);

  // 导航菜单项
  const navItems = [
    { label: '首页', path: '/' },
    { label: 'GitHub 榜单', path: '/skills' },
    { label: 'AI 资讯', path: '/news' },
    { label: '金融资讯', path: '/finance' },
  ];

  // 处理导航点击
  const handleNavClick = () => {
    setDrawerOpen(false);
  };

  return (
    <AppBar position="sticky" elevation={0}>
      <Toolbar sx={{ maxWidth: 1200, width: '100%', margin: '0 auto', px: { xs: 2, sm: 3 } }}>
        {/* Logo */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexGrow: 1 }}>
          <TrendingUpIcon sx={{ color: 'primary.main', fontSize: 28 }} />
          <Typography
            variant="h6"
            sx={{
              fontWeight: 700,
              background: 'linear-gradient(135deg, #c97f1a 0%, #f4c95d 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              letterSpacing: 'tight',
            }}
          >
            Skill Tracker
          </Typography>
        </Box>

        {/* 桌面端导航 */}
        {!isMobile && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            {navItems.map((item) => (
              <Button
                key={item.path}
                component={NavLink}
                to={item.path}
                sx={{
                  color: location.pathname === item.path ? 'primary.main' : 'text.secondary',
                  fontWeight: location.pathname === item.path ? 600 : 400,
                  '&:hover': { color: 'primary.main' },
                  px: 2,
                }}
              >
                {item.label}
              </Button>
            ))}
            <Box sx={{ ml: 1 }}>
              <UpdateStatus status={status} />
            </Box>
          </Box>
        )}

        {/* 移动端汉堡菜单 */}
        {isMobile && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <UpdateStatus status={status} />
            <IconButton
              edge="end"
              onClick={() => setDrawerOpen(true)}
              sx={{ color: 'text.primary' }}
            >
              <MenuIcon />
            </IconButton>
          </Box>
        )}
      </Toolbar>

      {/* 移动端抽屉菜单 */}
      <Drawer
        anchor="right"
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        PaperProps={{
          sx: { bgcolor: 'background.paper', width: 240, pt: 2 },
        }}
      >
        <List>
          {navItems.map((item) => (
            <ListItem
              key={item.path}
              component={NavLink}
              to={item.path}
              onClick={handleNavClick}
              sx={{
                color: location.pathname === item.path ? 'primary.main' : 'text.primary',
                bgcolor: location.pathname === item.path ? 'rgba(244, 201, 93, 0.25)' : 'transparent',
                borderLeft: location.pathname === item.path ? '3px solid' : '3px solid transparent',
                borderColor: 'primary.main',
                py: 1.5,
              }}
            >
              <ListItemText primary={item.label} primaryTypographyProps={{ fontWeight: 500 }} />
            </ListItem>
          ))}
        </List>
      </Drawer>
    </AppBar>
  );
}
