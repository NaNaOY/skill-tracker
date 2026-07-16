/**
 * 资讯卡片
 * 标题 + 来源标签 + 摘要 + 时间（相对时间显示）+ 原文链接
 */
import { Card, CardContent, Box, Typography, Chip, Link } from '@mui/material';
import ArticleIcon from '@mui/icons-material/Article';
import ScienceIcon from '@mui/icons-material/Science';
import CodeIcon from '@mui/icons-material/Code';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import dayjs from 'dayjs';
import 'dayjs/locale/zh-cn';
import relativeTime from 'dayjs/plugin/relativeTime';
import type { NewsItem } from '../../types';

// 初始化 dayjs 插件
dayjs.extend(relativeTime);
dayjs.locale('zh-cn');

interface NewsCardProps {
  item: NewsItem;
}

export default function NewsCard({ item }: NewsCardProps) {
  // 根据分类选择图标和颜色（向日葵治愈系：论文=暖橙、项目=叶绿、新闻=向日葵金）
  const getCategoryConfig = (category: string) => {
    switch (category) {
      case 'paper':
        return { icon: <ScienceIcon />, color: '#E89A2D', label: '论文' };
      case 'project':
        return { icon: <CodeIcon />, color: '#7FB069', label: '项目' };
      default:
        return { icon: <ArticleIcon />, color: '#E89A2D', label: '新闻' };
    }
  };

  const categoryConfig = getCategoryConfig(item.category);

  // 是否有可跳转的原文链接（金融资讯等无 url 的数据源不显示"阅读原文"，也不允许点击跳转）
  const hasLink = Boolean(item.url && item.url.trim());

  // 来源标签颜色（向日葵治愈系：HN=叶绿、arXiv=花心橙、机器之心=浅金、默认=暖灰）
  const getSourceColor = (source: string) => {
    switch (source) {
      case 'Hacker News':
        return '#7FB069';
      case 'arXiv':
        return '#C75A4F';
      case '机器之心':
        return '#E89A2D';
      default:
        return '#8A7556';
    }
  };

  return (
    <Card
      sx={{
        mb: 2,
        cursor: hasLink ? 'pointer' : 'default',
        transition: 'all 0.3s ease',
      }}
      onClick={
        hasLink
          ? () => window.open(item.url, '_blank', 'noopener,noreferrer')
          : undefined
      }
    >
      <CardContent sx={{ p: { xs: 2, sm: 2.5 } }}>
        {/* 来源标签 + 分类标签 + 时间 */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5, flexWrap: 'wrap' }}>
          <Chip
            label={item.source}
            size="small"
            sx={{
              bgcolor: `${getSourceColor(item.source)}20`,
              color: getSourceColor(item.source),
              fontWeight: 600,
              fontSize: '0.75rem',
            }}
          />
          <Chip
            icon={categoryConfig.icon}
            label={categoryConfig.label}
            size="small"
            variant="outlined"
            sx={{
              borderColor: `${categoryConfig.color}50`,
              color: categoryConfig.color,
              '& .MuiChip-icon': { color: categoryConfig.color, fontSize: 16 },
              fontSize: '0.75rem',
            }}
          />
          <Typography variant="caption" color="text.secondary" sx={{ ml: 'auto' }}>
            {dayjs(item.publishedAt).fromNow()}
          </Typography>
        </Box>

        {/* 标题 */}
        <Typography
          variant="h6"
          sx={{
            mb: 1,
            fontSize: { xs: '1rem', sm: '1.1rem' },
            fontWeight: 600,
            lineHeight: 1.4,
            color: 'text.primary',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}
        >
          {item.title}
        </Typography>

        {/* 摘要 */}
        {item.summary && (
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{
              display: '-webkit-box',
              WebkitLineClamp: 3,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
              lineHeight: 1.5,
              mb: 1,
            }}
          >
            {item.summary}
          </Typography>
        )}

        {/* 原文链接 —— 仅在有可跳转链接时显示（金融资讯无 url，不显示） */}
        {hasLink && (
          <Link
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 0.5,
              fontSize: '0.8rem',
              color: 'primary.light',
            }}
          >
            阅读原文
            <OpenInNewIcon sx={{ fontSize: 14 }} />
          </Link>
        )}
      </CardContent>
    </Card>
  );
}
