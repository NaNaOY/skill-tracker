/**
 * 页面布局壳组件
 * Navbar + Outlet + Footer
 * MUI Container 居中，最大宽度 lg
 */
import { Container, Box, Typography } from '@mui/material';
import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';

export default function Layout() {
  return (
    <Box
      className="layout-root"
      sx={{
        display: 'flex',
        flexDirection: 'column',
        minHeight: '100vh',
        position: 'relative',
      }}
    >
      {/* 顶部导航栏 */}
      <Navbar />

      {/* 主内容区域 */}
      <Container
        maxWidth="lg"
        component="main"
        sx={{
          flexGrow: 1,
          py: { xs: 2, sm: 3, md: 4 },
          px: { xs: 2, sm: 3 },
          position: 'relative',
          zIndex: 1,
        }}
      >
        <Outlet />
      </Container>

      {/* 页脚 */}
      <Box
        component="footer"
        sx={{
          mt: 'auto',
          borderTop: '1px solid',
          borderColor: 'divider',
          backgroundColor: 'rgba(255, 252, 243, 0.6)',
          position: 'relative',
          zIndex: 1,
        }}
      >
        {/* 装饰小图带：横向排列 elem 水彩元素，低透明度治愈点缀 */}
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
            gap: { xs: 1, sm: 2 },
            px: 2,
            pt: 3,
            pb: 1,
            opacity: 0.55,
          }}
        >
          {['elem-1.jpg', 'elem-3.jpg', 'elem-5.jpg', 'elem-2.jpg', 'elem-6.jpg'].map((img) => (
            <Box
              key={img}
              component="img"
              src={`/images/${img}`}
              alt=""
              sx={{
                width: { xs: 48, sm: 64 },
                height: { xs: 48, sm: 64 },
                objectFit: 'cover',
                borderRadius: '50%',
                border: '2px solid #E8DDC4',
              }}
            />
          ))}
        </Box>
        <Box sx={{ py: 2, px: 2, textAlign: 'center' }}>
          <Typography variant="body2" color="text.secondary">
            Skill Tracker © {new Date().getFullYear()} · GitHub 热门技能榜 + AI 资讯追踪
          </Typography>
          <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block' }}>
            数据每日 08:00（北京时间）自动更新
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}
