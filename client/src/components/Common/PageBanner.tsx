/**
 * 页面顶部 Banner
 * 水彩背景图 + 暖白渐变遮罩 + 标题副标题
 * 清新可爱、简约高雅：图片不喧宾夺主，文字清晰可读
 */
import { Box, Typography } from '@mui/material';

interface PageBannerProps {
  /** 背景图路径（/images/xxx.jpg） */
  image: string;
  /** 主标题 */
  title: string;
  /** 副标题 */
  subtitle?: string;
  /** 标题前的 emoji */
  emoji?: string;
}

export default function PageBanner({ image, title, subtitle, emoji }: PageBannerProps) {
  return (
    <Box
      sx={{
        position: 'relative',
        mb: 3,
        borderRadius: 4,
        overflow: 'hidden',
        minHeight: { xs: 140, sm: 180 },
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        // 暖色阴影
        boxShadow: '0 8px 30px rgba(232, 154, 45, 0.18)',
      }}
    >
      {/* 背景图 */}
      <Box
        component="img"
        src={image}
        alt=""
        sx={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          zIndex: 0,
        }}
      />
      {/* 暖白渐变遮罩（从两侧向中间渐淡，保证文字可读） */}
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          zIndex: 1,
          background:
            'linear-gradient(90deg, rgba(253,248,236,0.92) 0%, rgba(253,248,236,0.7) 35%, rgba(253,248,236,0.55) 50%, rgba(253,248,236,0.7) 65%, rgba(253,248,236,0.92) 100%)',
        }}
      />
      {/* 标题文字 */}
      <Box sx={{ position: 'relative', zIndex: 2, textAlign: 'center', px: 3, py: 2 }}>
        <Typography
          variant="h4"
          sx={{
            fontWeight: 800,
            color: '#3E2C1C',
            textShadow: '0 1px 8px rgba(253,248,236,0.8)',
            fontSize: { xs: '1.5rem', sm: '1.9rem' },
          }}
        >
          {emoji && <span style={{ marginRight: 8 }}>{emoji}</span>}
          {title}
        </Typography>
        {subtitle && (
          <Typography
            variant="body2"
            sx={{
              mt: 0.5,
              color: '#8A7556',
              fontSize: { xs: '0.8rem', sm: '0.9rem' },
              textShadow: '0 1px 6px rgba(253,248,236,0.7)',
            }}
          >
            {subtitle}
          </Typography>
        )}
      </Box>
    </Box>
  );
}
