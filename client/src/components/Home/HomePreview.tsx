/**
 * 首页预览卡片
 * 两栏卡片入口（左栏 Top3 技能预览、右栏最新 3 条资讯）
 * 点击跳转对应页面
 */
import { Card, CardContent, Box, Typography, Button, List, ListItem, Divider, Avatar } from '@mui/material';
import StarIcon from '@mui/icons-material/Star';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import 'dayjs/locale/zh-cn';
import relativeTime from 'dayjs/plugin/relativeTime';
import type { SkillItem, NewsItem } from '../../types';
import Reveal from '../effects/Reveal';

// 初始化 dayjs 插件
dayjs.extend(relativeTime);
dayjs.locale('zh-cn');

interface HomePreviewProps {
  skills: SkillItem[];
  news: NewsItem[];
}

export default function HomePreview({ skills, news }: HomePreviewProps) {
  const navigate = useNavigate();

  // 格式化数字
  const formatNumber = (num: number) => {
    if (num >= 1000) return (num / 1000).toFixed(1) + 'k';
    return num.toString();
  };

  // 排名颜色
  const getRankColor = (rank: number) => {
    if (rank === 1) return '#fbbf24';
    if (rank === 2) return '#94a3b8';
    if (rank === 3) return '#f97316';
    return '#7FB069';
  };

  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
        gap: 3,
      }}
    >
      {/* 左栏：Top3 技能预览 */}
      <Reveal>
        <Card sx={{ position: 'relative', overflow: 'hidden' }}>
          <CardContent sx={{ p: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
            <Typography variant="h6" sx={{ fontWeight: 600 }}>
              🔥 GitHub 热门 Top 3
            </Typography>
            <Button
              size="small"
              endIcon={<ArrowForwardIcon />}
              onClick={() => navigate('/skills')}
              sx={{ color: 'primary.light' }}
            >
              查看全部
            </Button>
          </Box>

          {skills.length === 0 ? (
            <Typography variant="body2" color="text.secondary" sx={{ py: 3, textAlign: 'center' }}>
              暂无榜单数据
            </Typography>
          ) : (
            <List sx={{ p: 0 }}>
              {skills.slice(0, 3).map((skill, index) => (
                <Box key={skill.repoName}>
                  {index > 0 && <Divider sx={{ my: 1, borderColor: 'divider' }} />}
                  <ListItem
                    sx={{ px: 0, py: 1.5, cursor: 'pointer' }}
                    onClick={() => window.open(skill.url, '_blank', 'noopener,noreferrer')}
                  >
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: 36,
                        height: 36,
                        borderRadius: 1,
                        bgcolor: `${getRankColor(skill.rank)}20`,
                        color: getRankColor(skill.rank),
                        fontWeight: 800,
                        fontSize: '1rem',
                        mr: 1.5,
                        flexShrink: 0,
                      }}
                    >
                      #{skill.rank}
                    </Box>
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography
                        variant="body2"
                        sx={{
                          fontWeight: 600,
                          color: 'primary.light',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {skill.repoName}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {skill.language || 'N/A'} · ⭐ {formatNumber(skill.stars)}
                      </Typography>
                    </Box>
                    {skill.starsToday > 0 && (
                      <Typography variant="caption" sx={{ color: 'success.main', fontWeight: 600, flexShrink: 0 }}>
                        +{skill.starsToday}
                      </Typography>
                    )}
                  </ListItem>
                </Box>
              ))}
            </List>
          )}
        </CardContent>
      </Card>
      </Reveal>

      {/* 右栏：最新 3 条资讯 */}
      <Reveal delay={120}>
        <Card sx={{ position: 'relative', overflow: 'hidden' }}>
          <CardContent sx={{ p: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
            <Typography variant="h6" sx={{ fontWeight: 600 }}>
              📰 最新 AI 资讯
            </Typography>
            <Button
              size="small"
              endIcon={<ArrowForwardIcon />}
              onClick={() => navigate('/news')}
              sx={{ color: 'primary.light' }}
            >
              查看全部
            </Button>
          </Box>

          {news.length === 0 ? (
            <Typography variant="body2" color="text.secondary" sx={{ py: 3, textAlign: 'center' }}>
              暂无资讯数据
            </Typography>
          ) : (
            <List sx={{ p: 0 }}>
              {news.slice(0, 3).map((item, index) => (
                <Box key={item.id}>
                  {index > 0 && <Divider sx={{ my: 1, borderColor: 'divider' }} />}
                  <ListItem
                    sx={{ px: 0, py: 1.5, cursor: 'pointer' }}
                    onClick={() => window.open(item.url, '_blank', 'noopener,noreferrer')}
                  >
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography
                        variant="body2"
                        sx={{
                          fontWeight: 500,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          display: '-webkit-box',
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical',
                          mb: 0.5,
                        }}
                      >
                        {item.title}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {item.source} · {dayjs(item.publishedAt).fromNow()}
                      </Typography>
                    </Box>
                  </ListItem>
                </Box>
              ))}
            </List>
          )}
        </CardContent>
      </Card>
      </Reveal>
    </Box>
  );
}
