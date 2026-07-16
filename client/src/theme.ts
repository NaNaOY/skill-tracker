/**
 * MUI 主题配置 ——「向日葵治愈」风格
 * 视觉语言还原图片1：暖白底 + 向日葵黄 + 叶绿 + 水彩晕染 + 童趣温暖
 */
import { createTheme } from '@mui/material/styles';

// 设计令牌（基于参考插画水彩色）
const primarySun = '#F4C95D';        // 向日葵黄
const primarySunDark = '#E89A2D';   // 花心橙（深一档，hover/active）
const primarySunSoft = '#FDE9B6';   // 浅米黄（背景/光晕）
const accentGreen = '#7FB069';      // 叶绿
const accentGreenDark = '#5A8F4A';  // 深叶绿
const bgWarm = '#FDF8EC';           // 暖白主背景
const bgPaper = '#FFFCF3';          // 卡片纸面（更亮一点）
const textDeep = '#3E2C1C';         // 深棕主文字
const textMuted = '#8A7556';        // 暖灰次要文字
const borderWarm = '#E8DDC4';       // 浅米边框
const shadowWarm = 'rgba(232, 154, 45, 0.18)'; // 暖色阴影

export const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: primarySun,
      light: '#FFD27A',
      dark: primarySunDark,
      contrastText: '#3E2C1C',
    },
    secondary: {
      main: accentGreen,
      light: '#A4C98E',
      dark: accentGreenDark,
      contrastText: '#FFFCF3',
    },
    background: {
      default: bgWarm,
      paper: bgPaper,
    },
    text: {
      primary: textDeep,
      secondary: textMuted,
    },
    success: {
      main: '#7FB069',
      light: '#A4C98E',
      dark: '#5A8F4A',
    },
    warning: {
      main: '#F4A93D',
      light: '#FBC97A',
      dark: '#D88A1C',
    },
    error: {
      main: '#E27A6F',
      light: '#F0A39A',
      dark: '#C75A4F',
    },
    divider: borderWarm,
  },
  typography: {
    // 清晰易读字体栈：中文优先（苹方/微软雅黑），英文回退系统无衬线
    // 移除 Comic Sans / Marker Felt（中文渲染差、可读性弱）
    fontFamily:
      '"PingFang SC", "Microsoft YaHei", "Helvetica Neue", "Segoe UI", -apple-system, BlinkMacSystemFont, system-ui, sans-serif',
    h1: { fontWeight: 800, fontSize: '2.75rem', letterSpacing: '-0.01em' },
    h2: { fontWeight: 800, fontSize: '2.5rem', letterSpacing: '-0.01em' },
    h3: { fontWeight: 700, fontSize: '2rem' },
    h4: { fontWeight: 700, fontSize: '1.75rem', letterSpacing: '-0.005em' },
    h5: { fontWeight: 700, fontSize: '1.35rem' },
    h6: { fontWeight: 700, fontSize: '1.1rem' },
    subtitle1: { fontSize: '1.1rem', fontWeight: 500, color: textMuted, lineHeight: 1.7 },
    body1: { fontSize: '1rem', fontWeight: 500, lineHeight: 1.8, color: textDeep },
    body2: { fontSize: '0.95rem', fontWeight: 500, lineHeight: 1.7, color: textMuted },
    button: {
      textTransform: 'none',
      fontWeight: 600,
    },
    caption: { fontSize: '0.8rem', fontWeight: 500, letterSpacing: '0.02em' },
  },
  shape: {
    borderRadius: 16,
  },
  components: {
    MuiCard: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        root: {
          backgroundColor: bgPaper,
          border: `1px solid ${borderWarm}`,
          backgroundImage: 'none',
          borderRadius: 20,
          boxShadow: `0 4px 20px ${shadowWarm}`,
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          '&:hover': {
            borderColor: primarySun,
            boxShadow: `0 8px 30px rgba(232, 154, 45, 0.25)`,
            transform: 'translateY(-4px)',
          },
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 999, // 全圆角药丸状，呼应童趣
          padding: '0.6rem 1.5rem',
          fontSize: '0.95rem',
        },
        containedPrimary: {
          background: `linear-gradient(135deg, ${primarySun} 0%, ${primarySunDark} 100%)`,
          color: '#FFFCF3',
          boxShadow: `0 4px 16px ${shadowWarm}`,
          '&:hover': {
            background: `linear-gradient(135deg, ${primarySunDark} 0%, #D08015 100%)`,
            transform: 'translateY(-2px)',
            boxShadow: `0 8px 24px rgba(232, 154, 45, 0.4)`,
          },
        },
        outlinedPrimary: {
          borderColor: primarySun,
          color: primarySunDark,
          '&:hover': {
            borderColor: primarySunDark,
            backgroundColor: 'rgba(244, 201, 93, 0.15)',
          },
        },
        outlined: {
          borderColor: borderWarm,
          color: textDeep,
          '&:hover': {
            borderColor: primarySun,
            backgroundColor: 'rgba(244, 201, 93, 0.1)',
          },
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          backgroundColor: bgPaper,
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 999,
          borderWidth: 1,
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          backgroundColor: 'rgba(253, 248, 236, 0.85)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          borderBottom: `1px solid ${borderWarm}`,
          backgroundImage: 'none',
          boxShadow: 'none',
          color: textDeep,
        },
      },
    },
    MuiTab: {
      styleOverrides: {
        root: {
          fontWeight: 700,
          fontSize: '0.95rem',
          minWidth: 80,
        },
      },
    },
    MuiAlert: {
      styleOverrides: {
        filledSuccess: {
          backgroundColor: 'rgba(127, 176, 105, 0.18)',
          color: accentGreenDark,
          border: `1px solid ${accentGreen}`,
        },
        filledError: {
          backgroundColor: 'rgba(226, 122, 111, 0.18)',
          color: '#C75A4F',
          border: '1px solid #E27A6F',
        },
        filledInfo: {
          backgroundColor: 'rgba(244, 201, 93, 0.25)',
          color: primarySunDark,
          border: `1px solid ${primarySun}`,
        },
      },
    },
  },
});

export default theme;
