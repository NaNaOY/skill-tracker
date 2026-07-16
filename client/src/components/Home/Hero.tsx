/**
 * 首页 Hero 区域 —— 基于「向日葵猫咪」水彩插画重新排版
 * 布局：左侧文案 + 右侧插画，温暖治愈、信息层次清晰
 */
import { Box, Typography, Button, Chip, Grid } from '@mui/material';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import ArticleIcon from '@mui/icons-material/Article';
import RefreshIcon from '@mui/icons-material/Refresh';
import GitHubIcon from '@mui/icons-material/GitHub';
import SmartToyIcon from '@mui/icons-material/SmartToy';
import AccountBalanceIcon from '@mui/icons-material/AccountBalance';
import LaserFlow from '../LaserFlow/LaserFlow';

interface HeroProps {
  onUpdate: () => void;
  updating: boolean;
}

const accentColors = {
  sun: '#F4C95D',
  sunDark: '#E89A2D',
  sunSoft: '#FDE9B6',
  green: '#7FB069',
  greenSoft: 'rgba(127, 176, 105, 0.18)',
  textDeep: '#3E2C1C',
  textMuted: '#8A7556',
  bgWarm: '#FDF8EC',
  bgPaper: '#FFFCF3',
  borderWarm: '#E8DDC4',
};

export default function Hero({ onUpdate, updating }: HeroProps) {
  return (
    <Box
      sx={{
        position: 'relative',
        width: '100%',
        minHeight: { xs: 'auto', md: 520 },
        mb: 4,
        overflow: 'hidden',
        borderRadius: 4,
        background: `linear-gradient(135deg, ${accentColors.bgPaper} 0%, ${accentColors.bgWarm} 50%, #FFF5E0 100%)`,
        border: `1px solid ${accentColors.borderWarm}`,
        boxShadow: '0 8px 32px rgba(232, 154, 45, 0.12)',
      }}
    >
      {/* ===== 可交互激光流背景层（柔和暖金光晕，边缘渐隐） ===== */}
      <Box
        aria-hidden
        sx={{
          position: 'absolute',
          inset: 0,
          zIndex: 0,
          opacity: { xs: 0.22, md: 0.32 },
          mixBlendMode: 'screen',
          // 边缘渐隐：让激光流在容器中心最明显，四周自然融入背景，避免脏边
          WebkitMaskImage:
            'radial-gradient(ellipse at center, rgba(0,0,0,1) 0%, rgba(0,0,0,0.85) 45%, rgba(0,0,0,0.35) 72%, rgba(0,0,0,0) 100%)',
          maskImage:
            'radial-gradient(ellipse at center, rgba(0,0,0,1) 0%, rgba(0,0,0,0.85) 45%, rgba(0,0,0,0.35) 72%, rgba(0,0,0,0) 100%)',
        }}
        onMouseMove={(e) => {
          const el = e.currentTarget.firstChild as HTMLElement | null;
          if (el) {
            const rect = e.currentTarget.getBoundingClientRect();
            el.style.setProperty('--mx', `${e.clientX - rect.left}px`);
            el.style.setProperty('--my', `${e.clientY - rect.top}px`);
          }
        }}
      >
        <LaserFlow
          style={{ width: '100%', height: '100%' }}
          color="#F4C95D"
          horizontalBeamOffset={0.5}
          verticalBeamOffset={0.45}
          horizontalSizing={0.55}
          verticalSizing={0.28}
          wispDensity={0.45}
          wispSpeed={5.5}
          flowSpeed={0.06}
          flowStrength={0.04}
          fogIntensity={0.12}
          fogFallSpeed={0.38}
          mouseTiltStrength={0.01}
          wispIntensity={2.6}
          decay={1.3}
        />
      </Box>

      {/* ===== 水彩晕染装饰光斑 ===== */}
      <Box
        aria-hidden
        sx={{
          position: 'absolute',
          top: '-10%',
          right: '-5%',
          width: { xs: 280, md: 420 },
          height: { xs: 280, md: 420 },
          borderRadius: '50%',
          background: `radial-gradient(circle, rgba(244,201,93,0.35) 0%, rgba(244,201,93,0.12) 45%, transparent 70%)`,
          filter: 'blur(20px)',
          zIndex: 0,
        }}
      />
      <Box
        aria-hidden
        sx={{
          position: 'absolute',
          bottom: '-8%',
          left: '-6%',
          width: { xs: 220, md: 340 },
          height: { xs: 220, md: 340 },
          borderRadius: '50%',
          background: `radial-gradient(circle, rgba(127,176,105,0.22) 0%, rgba(127,176,105,0.08) 45%, transparent 70%)`,
          filter: 'blur(18px)',
          zIndex: 0,
        }}
      />
      <Box
        aria-hidden
        sx={{
          position: 'absolute',
          top: '18%',
          left: '8%',
          width: 16,
          height: 16,
          borderRadius: '50%',
          background: 'rgba(244, 201, 93, 0.55)',
          filter: 'blur(4px)',
          zIndex: 0,
        }}
      />
      <Box
        aria-hidden
        sx={{
          position: 'absolute',
          bottom: '22%',
          right: '42%',
          width: 12,
          height: 12,
          borderRadius: '50%',
          background: 'rgba(232, 154, 45, 0.45)',
          filter: 'blur(3px)',
          zIndex: 0,
        }}
      />

      {/* ===== 主内容区 ===== */}
      <Grid
        container
        alignItems="center"
        sx={{
          position: 'relative',
          zIndex: 1,
          minHeight: { xs: 'auto', md: 520 },
        }}
      >
        {/* 左侧文案 */}
        <Grid
          item
          xs={12}
          md={7}
          sx={{
            order: { xs: 2, md: 1 },
            py: { xs: 4, sm: 5, md: 6 },
            px: { xs: 3, sm: 4, md: 6 },
          }}
        >
          <Box sx={{ maxWidth: 560 }}>
            {/* 顶部小标签 */}
            <Chip
              icon={<TrendingUpIcon sx={{ fontSize: 16, color: accentColors.sunDark }} />}
              label="技术趋势每日追踪"
              sx={{
                mb: 2,
                backgroundColor: accentColors.sunSoft,
                color: accentColors.sunDark,
                fontWeight: 700,
                fontSize: '0.85rem',
                border: `1px solid rgba(244, 201, 93, 0.5)`,
                '& .MuiChip-icon': { color: accentColors.sunDark },
              }}
            />

            {/* 主标题 */}
            <Typography
              variant="h2"
              sx={{
                fontWeight: 800,
                mb: 2,
                fontSize: { xs: '2rem', sm: '2.5rem', md: '2.9rem' },
                lineHeight: 1.18,
                color: accentColors.textDeep,
              }}
            >
              追踪技术前沿
              <br />
              <Box
                component="span"
                sx={{
                  background: `linear-gradient(135deg, #c97f1a 0%, ${accentColors.sunDark} 50%, ${accentColors.sun} 100%)`,
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                }}
              >
                洞察 AI 趋势
              </Box>
            </Typography>

            {/* 副标题 */}
            <Typography
              variant="subtitle1"
              sx={{
                mb: 3,
                maxWidth: 480,
                color: accentColors.textMuted,
                fontSize: { xs: '1rem', sm: '1.08rem' },
              }}
            >
              每日自动抓取 GitHub 热门项目、AI 领域资讯与金融动态，让每一次打开都充满新发现。
            </Typography>

            {/* 三个特色标签 */}
            <Box
              sx={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: 1.5,
                mb: 4,
              }}
            >
              <Chip
                icon={<GitHubIcon sx={{ fontSize: 16 }} />}
                label="GitHub 热门"
                sx={{
                  backgroundColor: accentColors.bgPaper,
                  color: accentColors.textDeep,
                  border: `1px solid ${accentColors.borderWarm}`,
                  fontWeight: 600,
                  '&:hover': { borderColor: accentColors.sun, backgroundColor: accentColors.sunSoft },
                }}
              />
              <Chip
                icon={<SmartToyIcon sx={{ fontSize: 16 }} />}
                label="AI 资讯"
                sx={{
                  backgroundColor: accentColors.bgPaper,
                  color: accentColors.textDeep,
                  border: `1px solid ${accentColors.borderWarm}`,
                  fontWeight: 600,
                  '&:hover': { borderColor: accentColors.green, backgroundColor: accentColors.greenSoft },
                }}
              />
              <Chip
                icon={<AccountBalanceIcon sx={{ fontSize: 16 }} />}
                label="金融动态"
                sx={{
                  backgroundColor: accentColors.bgPaper,
                  color: accentColors.textDeep,
                  border: `1px solid ${accentColors.borderWarm}`,
                  fontWeight: 600,
                  '&:hover': { borderColor: accentColors.sun, backgroundColor: accentColors.sunSoft },
                }}
              />
            </Box>

            {/* CTA 按钮组 */}
            <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
              <Button
                variant="contained"
                size="large"
                startIcon={<TrendingUpIcon />}
                href="/skills"
                sx={{
                  px: 3,
                  py: 1.2,
                }}
              >
                查看技能榜单
              </Button>
              <Button
                variant="outlined"
                size="large"
                startIcon={<ArticleIcon />}
                href="/news"
                sx={{
                  px: 3,
                  py: 1.2,
                  borderColor: accentColors.borderWarm,
                  color: accentColors.textDeep,
                  '&:hover': {
                    borderColor: accentColors.sun,
                    backgroundColor: 'rgba(244, 201, 93, 0.1)',
                  },
                }}
              >
                浏览 AI 资讯
              </Button>
              <Button
                variant="outlined"
                size="large"
                color="primary"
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
                onClick={onUpdate}
                disabled={updating}
                sx={{ px: 3, py: 1.2 }}
              >
                {updating ? '更新中' : '立即更新'}
              </Button>
            </Box>
          </Box>
        </Grid>

        {/* 右侧插画 */}
        <Grid
          item
          xs={12}
          md={5}
          sx={{
            order: { xs: 1, md: 2 },
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            py: { xs: 4, md: 0 },
            px: { xs: 3, md: 4 },
            position: 'relative',
          }}
        >
          <Box
            sx={{
              position: 'relative',
              width: { xs: '100%', sm: 420, md: '100%' },
              maxWidth: 440,
              animation: 'float 6s ease-in-out infinite',
              '@keyframes float': {
                '0%, 100%': { transform: 'translateY(0px)' },
                '50%': { transform: 'translateY(-10px)' },
              },
            }}
          >
            {/* 插画外发光底 */}
            <Box
              aria-hidden
              sx={{
                position: 'absolute',
                inset: { xs: '-6%', md: '-10%' },
                borderRadius: '50%',
                background: `radial-gradient(circle, rgba(244,201,93,0.28) 0%, rgba(244,201,93,0.1) 45%, transparent 70%)`,
                filter: 'blur(16px)',
                zIndex: 0,
              }}
            />

            {/* 暖白纸面卡片框：让插画“坐”在框里，不再悬空 */}
            <Box
              sx={{
                position: 'relative',
                zIndex: 1,
                backgroundColor: accentColors.bgPaper,
                borderRadius: 4, // 32px，与 Hero 外框一致
                border: `1px solid ${accentColors.borderWarm}`,
                boxShadow: '0 12px 40px rgba(62, 44, 28, 0.10)',
                p: { xs: 1.5, md: 2 },
              }}
            >
              {/* 图片框：圆角略小于外框，形成层次 */}
              <Box
                sx={{
                  position: 'relative',
                  width: '100%',
                  aspectRatio: '4 / 3',
                  borderRadius: 3, // 24px
                  overflow: 'hidden',
                  backgroundColor: '#FFF9ED',
                }}
              >
                <Box
                  component="img"
                  src="/images/hero-sunflower-wide.jpg"
                  alt="向日葵与猫咪"
                  sx={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    objectPosition: 'center bottom',
                  }}
                />
              </Box>
            </Box>

            {/* 装饰小圆点 */}
            <Box
              aria-hidden
              sx={{
                position: 'absolute',
                top: '4%',
                right: '-5%',
                width: 24,
                height: 24,
                borderRadius: '50%',
                background: accentColors.sun,
                opacity: 0.7,
                filter: 'blur(2px)',
                zIndex: 2,
                animation: 'pulse 3s ease-in-out infinite',
                '@keyframes pulse': {
                  '0%, 100%': { transform: 'scale(1)', opacity: 0.7 },
                  '50%': { transform: 'scale(1.15)', opacity: 0.9 },
                },
              }}
            />
            <Box
              aria-hidden
              sx={{
                position: 'absolute',
                bottom: '8%',
                left: '-7%',
                width: 18,
                height: 18,
                borderRadius: '50%',
                background: accentColors.green,
                opacity: 0.6,
                filter: 'blur(2px)',
                zIndex: 2,
                animation: 'pulse 4s ease-in-out infinite 0.5s',
              }}
            />
          </Box>
        </Grid>
      </Grid>
    </Box>
  );
}
