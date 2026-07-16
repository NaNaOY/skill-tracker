/** @type {import('tailwindcss').Config} */
// Tailwind CSS 配置
// 扩展科技感配色 + 自定义字体
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      // 科技感配色方案
      colors: {
        // 深色背景系
        'tech-dark': '#0a0e1a',
        'tech-darker': '#060912',
        'tech-surface': '#131826',
        'tech-border': '#1e2a3f',
        // 主色调 - 蓝紫色科技感
        'tech-primary': '#6366f1',
        'tech-primary-light': '#818cf8',
        'tech-primary-dark': '#4f46e5',
        // 辅助色
        'tech-accent': '#06b6d4',
        'tech-success': '#10b981',
        'tech-warning': '#f59e0b',
        'tech-error': '#ef4444',
        // 文字色
        'tech-text': '#e2e8f0',
        'tech-text-secondary': '#94a3b8',
        'tech-text-muted': '#64748b',
      },
      // 字体
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      // 动画
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
        'fade-in': 'fadeIn 0.5s ease-in-out',
      },
      keyframes: {
        glow: {
          '0%': { boxShadow: '0 0 5px rgba(99, 102, 241, 0.3)' },
          '100%': { boxShadow: '0 0 20px rgba(99, 102, 241, 0.6)' },
        },
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
};
