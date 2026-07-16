/**
 * 单条技能卡片
 * 排名序号（大号醒目字体，前3名特殊配色）+ 仓库名 + 简介 + Star/Fork 统计 + 语言标签 + 跳转链接
 */
import { Card, CardContent, Box, Typography, Chip, IconButton, Avatar, Link } from '@mui/material';
import StarIcon from '@mui/icons-material/Star';
import ForkRightIcon from '@mui/icons-material/GitHub';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import type { SkillItem } from '../../types';

interface SkillCardProps {
  item: SkillItem;
}

export default function SkillCard({ item }: SkillCardProps) {
  // 前 3 名特殊配色
  const getRankColor = (rank: number) => {
    if (rank === 1) return { bg: 'linear-gradient(135deg, #fbbf24, #f59e0b)', color: '#1a1a2e' };
    if (rank === 2) return { bg: 'linear-gradient(135deg, #cbd5e1, #94a3b8)', color: '#1a1a2e' };
    if (rank === 3) return { bg: 'linear-gradient(135deg, #f97316, #ea580c)', color: '#ffffff' };
    return { bg: 'rgba(244, 201, 93, 0.25)', color: '#8A6A1F' };
  };

  const rankStyle = getRankColor(item.rank);

  // 格式化数字（如 12345 → 12.3k）
  const formatNumber = (num: number) => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'k';
    return num.toString();
  };

  return (
    <Card
      sx={{
        display: 'flex',
        flexDirection: { xs: 'column', sm: 'row' },
        alignItems: { sm: 'stretch' },
        mb: 2,
        overflow: 'hidden',
      }}
    >
      {/* 排名序号 */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          minWidth: { xs: '100%', sm: 80 },
          minHeight: { xs: 60, sm: 'auto' },
          background: rankStyle.bg,
          color: rankStyle.color,
        }}
      >
        <Typography
          variant="h3"
          sx={{
            fontWeight: 800,
            fontSize: { xs: '2rem', sm: '2.5rem' },
          }}
        >
          #{item.rank}
        </Typography>
      </Box>

      {/* 卡片内容 */}
      <CardContent sx={{ flex: 1, p: { xs: 2, sm: 3 } }}>
        {/* 头像 + 仓库名 */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1 }}>
          {item.avatar && (
            <Avatar
              src={item.avatar}
              alt={item.repoName}
              sx={{ width: 32, height: 32, border: '1px solid', borderColor: 'divider' }}
            />
          )}
          <Link
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            sx={{
              color: 'primary.light',
              fontWeight: 600,
              fontSize: '1.1rem',
              '&:hover': { color: 'primary.main' },
            }}
          >
            {item.repoName}
          </Link>
          <IconButton
            size="small"
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            sx={{ color: 'text.secondary', ml: 'auto' }}
          >
            <OpenInNewIcon fontSize="small" />
          </IconButton>
        </Box>

        {/* 简介 */}
        {item.description && (
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{
              mb: 2,
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
              lineHeight: 1.5,
            }}
          >
            {item.description}
          </Typography>
        )}

        {/* 统计信息 */}
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5, alignItems: 'center' }}>
          {/* 语言标签 */}
          {item.language && (
            <Chip
              label={item.language}
              size="small"
              variant="outlined"
              sx={{ borderColor: 'rgba(232, 154, 45, 0.4)', color: 'primary.dark' }}
            />
          )}

          {/* 总 Star 数 */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <StarIcon sx={{ fontSize: 18, color: 'warning.main' }} />
            <Typography variant="body2" sx={{ fontWeight: 500 }}>
              {formatNumber(item.stars)}
            </Typography>
          </Box>

          {/* Fork 数 */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <ForkRightIcon sx={{ fontSize: 18, color: 'text.secondary' }} />
            <Typography variant="body2" color="text.secondary">
              {formatNumber(item.forks)}
            </Typography>
          </Box>

          {/* 今日 Star 增长 */}
          {item.starsToday > 0 && (
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 0.5,
                px: 1,
                py: 0.25,
                borderRadius: 1,
                bgcolor: 'rgba(16, 185, 129, 0.12)',
              }}
            >
              <TrendingUpIcon sx={{ fontSize: 16, color: 'success.main' }} />
              <Typography variant="body2" sx={{ color: 'success.main', fontWeight: 600 }}>
                +{item.starsToday} 今日
              </Typography>
            </Box>
          )}
        </Box>
      </CardContent>
    </Card>
  );
}
