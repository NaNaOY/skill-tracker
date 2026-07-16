/**
 * 根组件 + 路由配置
 * 路由结构：
 *   /         → HomePage
 *   /skills   → SkillsPage
 *   /news     → NewsPage
 *   /finance  → FinancePage
 *   *         → 重定向到首页
 * Layout 作为父路由，包含 Navbar + Outlet
 */
import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout/Layout';
import HomePage from './pages/HomePage';
import SkillsPage from './pages/SkillsPage';
import NewsPage from './pages/NewsPage';
import FinancePage from './pages/FinancePage';
import RippleBurst from './components/effects/RippleBurst';
import MouseAura from './components/effects/MouseAura';

function App() {
  return (
    <>
      {/* 全局鼠标点击水彩光斑动效（装饰性，不阻挡交互） */}
      <RippleBurst />
      {/* 全局鼠标互动光晕背景（随鼠标缓动跟随，水彩治愈风） */}
      <MouseAura />
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/skills" element={<SkillsPage />} />
          <Route path="/news" element={<NewsPage />} />
          <Route path="/finance" element={<FinancePage />} />
          {/* 未知路由重定向到首页 */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </>
  );
}

export default App;
