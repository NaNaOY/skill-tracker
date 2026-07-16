/**
 * 技能榜单横版轮播卡片
 * 正方形大卡：顶部彩色渐变区 + 大号排名徽章；底部 repo 名/简介/统计
 */
import { Box, Typography, Chip, Avatar, IconButton } from '@mui/material';
import StarIcon from '@mui/icons-material/Star';
import ForkRightIcon from '@mui/icons-material/GitHub';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import type { SkillItem } from '../../types';

interface SkillCarouselCardProps {
  item: SkillItem;
}

// 排名 1~5 各自对应一张秋日猫咪背景图，循环复用
// 暖色渐变遮罩让画面与卡片融合，保证头像/徽章可读
function getRankStyle(rank: number) {
  const bgIndex = ((rank - 1) % 5) + 1;
  return {
    bg: `linear-gradient(135deg, rgba(244, 201, 93, 0.45) 0%, rgba(232, 154, 45, 0.45) 100%)`,
    bgImage: `/images/bg-${bgIndex}.jpg`,
    badge: '#fff',
  };
}

export default function SkillCarouselCard({ item }: SkillCarouselCardProps) {
  const style = getRankStyle(item.rank);

  return (
    <Box
      sx={{
        // 固定宽度 snap item
        flex: '0 0 220px',
        scrollSnapAlign: 'start',
        borderRadius: 3,
        overflow: 'hidden',
        backgroundColor: 'background.paper',
        border: '1px solid #E8DDC4',
        boxShadow: '0 4px 16px rgba(232, 154, 45, 0.12)',
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        cursor: 'pointer',
        '&:hover': {
          transform: 'translateY(-6px)',
          boxShadow: '0 12px 30px rgba(232, 154, 45, 0.25)',
          borderColor: '#F4C95D',
        },
      }}
      onClick={() => window.open(item.url, '_blank', 'noopener,noreferrer')}
    >
      {/* 顶部背景图区 + 暖色渐变遮罩 + 排名徽章 + 头像 */}
      <Box
        sx={{
          position: 'relative',
          height: 140,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
        }}
      >
        {/* 背景图（秋日猫咪水彩） */}
        <Box
          component="img"
          src={style.bgImage}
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
        {/* 暖色渐变遮罩：让水彩与卡片融合 + 保证头像/徽章可读 */}
        <Box
          sx={{
            position: 'absolute',
            inset: 0,
            background: style.bg,
            zIndex: 1,
          }}
        />

        {/* 装饰圆点（左上 + 右下） */}
        <Box
          sx={{
            position: 'absolute',
            top: 12,
            left: 12,
            width: 24,
            height: 24,
            borderRadius: '50%',
            background: 'rgba(255, 255, 255, 0.35)',
            zIndex: 2,
          }}
        />
        <Box
          sx={{
            position: 'absolute',
            bottom: 12,
            right: 12,
            width: 36,
            height: 36,
            borderRadius: '50%',
            background: 'rgba(255, 255, 255, 0.25)',
            zIndex: 2,
          }}
        />

        {/* 头像（居中偏上） */}
        {item.avatar && (
          <Avatar
            src={item.avatar}
            alt={item.repoName}
            sx={{
              width: 60,
              height: 60,
              border: '3px solid rgba(255, 255, 255, 0.9)',
              boxShadow: '0 4px 12px rgba(0, 0, 0, 0.18)',
              position: 'absolute',
              top: 20,
              left: '50%',
              transform: 'translateX(-50%)',
              zIndex: 3,
            }}
          />
        )}

        {/* 排名徽章 */}
        <Box
          sx={{
            position: 'absolute',
            bottom: -18,
            left: '50%',
            transform: 'translateX(-50%)',
            width: 48,
            height: 48,
            borderRadius: '50%',
            background: '#FFFCF3',
            border: '3px solid #E89A2D',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)',
            zIndex: 4,
          }}
        >
          <Typography sx={{ fontWeight: 800, fontSize: '0.9rem', color: '#8A6A1F' }}>
            #{item.rank}
          </Typography>
        </Box>
      </Box>

      {/* 底部文字区 */}
      <Box sx={{ p: 2, pt: 3, textAlign: 'center' }}>
        <Typography
          sx={{
            fontWeight: 700,
            fontSize: '0.95rem',
            color: '#3E2C1C',
            mb: 0.5,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {item.repoName}
        </Typography>
        {item.description && (
          <Typography
            variant="caption"
            sx={{
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
              color: '#8A7556',
              lineHeight: 1.5,
              minHeight: '2.4em',
              mb: 1,
            }}
          >
            {item.description}
          </Typography>
        )}

        {/* 语言 + 统计 */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 1,
            mt: 1,
            flexWrap: 'wrap',
          }}
        >
          {item.language && (
            <Chip
              label={item.language}
              size="small"
              sx={{
                height: 20,
                fontSize: '0.7rem',
                backgroundColor: 'rgba(244, 201, 93, 0.2)',
                color: '#8A6A1F',
                border: '1px solid rgba(232, 154, 45, 0.3)',
                '& .MuiChip-label': { px: 1 },
              }}
            />
          )}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.3 }}>
            <StarIcon sx={{ fontSize: 14, color: '#E89A2D' }} />
            <Typography variant="caption" sx={{ color: '#8A6A1F', fontWeight: 600 }}>
              {formatNumber(item.stars)}
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.3 }}>
            <ForkRightIcon sx={{ fontSize: 14, color: '#8A7556' }} />
            <Typography variant="caption" sx={{ color: '#8A7556' }}>
              {formatNumber(item.forks)}
            </Typography>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}

function formatNumber(num: number) {
  if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
  if (num >= 1000) return (num / 1000).toFixed(1) + 'k';
  return num.toString();
}
