/**
 * 榜单列表容器
 * 日期选择器（下拉最近7天）+ 加载骨架屏 + SkillCard 列表渲染 + 空状态提示
 * 支持按榜单周期（daily/weekly/monthly）查询
 */
import { useState, useEffect, useRef } from 'react';
import {
  Box,
  Typography,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Skeleton,
  Alert,
  AlertTitle,
  Button,
  IconButton,
} from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import SkillCarouselCard from './SkillCarouselCard';
import { getSkills, getSkillDates } from '../../api/client';
import type { SkillItem, SkillPeriod } from '../../types';

interface SkillListProps {
  /** 初始日期 */
  initialDate?: string;
  /** 榜单周期 */
  period?: SkillPeriod;
}

export default function SkillList({ initialDate, period = 'daily' }: SkillListProps) {
  const [skills, setSkills] = useState<SkillItem[]>([]);
  const [dates, setDates] = useState<string[]>([]);
  const [selectedDate, setSelectedDate] = useState<string>(initialDate || '');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  // 监听横向滚动，更新 activeIndex（用于分页指示点）
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const handleScroll = () => {
      const cardWidth = 220; // 卡片宽度
      const gap = 16; // gap
      const idx = Math.round(el.scrollLeft / (cardWidth + gap));
      setActiveIndex(Math.min(idx, Math.max(0, skills.length - 1)));
    };
    el.addEventListener('scroll', handleScroll, { passive: true });
    return () => el.removeEventListener('scroll', handleScroll);
  }, [skills.length]);

  // 翻页
  const scrollBy = (direction: 1 | -1) => {
    const el = scrollRef.current;
    if (!el) return;
    const cardWidth = 220;
    const gap = 16;
    el.scrollBy({ left: direction * (cardWidth + gap) * 2, behavior: 'smooth' });
  };

  // 获取可用日期列表（按周期查询）
  useEffect(() => {
    const fetchDates = async () => {
      try {
        const res = await getSkillDates(period);
        if (res.code === 200 && res.data.length > 0) {
          setDates(res.data);
          // 如果没有指定初始日期，使用最新的日期
          if (!initialDate && res.data.length > 0) {
            setSelectedDate(res.data[0]);
          }
        } else {
          // 无数据时使用今天
          const today = new Date();
          const beijingTime = new Date(today.getTime() + 8 * 60 * 60 * 1000);
          const dateStr = beijingTime.toISOString().split('T')[0];
          setDates([dateStr]);
          setSelectedDate(dateStr);
        }
      } catch (err) {
        console.error('获取日期列表失败:', err);
      }
    };
    fetchDates();
  }, [initialDate, period]);

  // 获取技能数据
  useEffect(() => {
    if (!selectedDate) return;

    const fetchSkills = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await getSkills(selectedDate, period);
        if (res.code === 200) {
          setSkills(res.data);
        } else {
          setError(res.message || '获取数据失败');
        }
      } catch (err: any) {
        setError(err.message || '网络请求失败');
      } finally {
        setLoading(false);
      }
    };

    fetchSkills();
  }, [selectedDate, period]);

  // 重新加载
  const handleRefresh = () => {
    if (!selectedDate) return;
    setLoading(true);
    setError(null);
    getSkills(selectedDate, period)
      .then((res) => {
        if (res.code === 200) {
          setSkills(res.data);
        }
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  return (
    <Box>
      {/* 日期选择器 + 刷新按钮 */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3, flexWrap: 'wrap' }}>
        <FormControl size="small" sx={{ minWidth: 200 }}>
          <InputLabel>选择日期</InputLabel>
          <Select
            value={selectedDate}
            label="选择日期"
            onChange={(e) => setSelectedDate(e.target.value)}
          >
            {dates.map((date) => (
              <MenuItem key={date} value={date}>
                {date}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
        <Button
          size="small"
          startIcon={<RefreshIcon />}
          onClick={handleRefresh}
          sx={{ color: 'text.secondary' }}
        >
          刷新
        </Button>
      </Box>

      {/* 加载骨架屏 */}
      {loading && (
        <Box>
          {[1, 2, 3, 4, 5].map((i) => (
            <Skeleton
              key={i}
              variant="rounded"
              height={120}
              sx={{ mb: 2, bgcolor: 'rgba(30, 42, 63, 0.5)' }}
            />
          ))}
        </Box>
      )}

      {/* 错误状态 */}
      {error && !loading && (
        <Alert severity="error" sx={{ mb: 2 }}>
          <AlertTitle>加载失败</AlertTitle>
          {error}
          <Button size="small" onClick={handleRefresh} sx={{ ml: 2 }}>
            重试
          </Button>
        </Alert>
      )}

      {/* 空状态 */}
      {!loading && !error && skills.length === 0 && (
        <Box
          sx={{
            textAlign: 'center',
            py: 6,
            color: 'text.secondary',
          }}
        >
          <Box
            component="img"
            src="/images/elem-4.jpg"
            alt=""
            sx={{
              width: 120,
              height: 120,
              objectFit: 'cover',
              borderRadius: '50%',
              border: '3px solid #E8DDC4',
              mb: 2,
              opacity: 0.85,
            }}
          />
          <Typography variant="h6" sx={{ mb: 1 }}>
            暂无榜单数据
          </Typography>
          <Typography variant="body2">
            所选日期 {selectedDate} 暂无数据，请选择其他日期或等待更新
          </Typography>
        </Box>
      )}

      {/* 横版轮播（图片所示：正方卡横排 + 底部 Prev/Next + 圆点指示） */}
      {!loading && !error && skills.length > 0 && (
        <Box className="fade-in">
          {/* 横版滚动容器 */}
          <Box
            ref={scrollRef}
            sx={{
              display: 'flex',
              gap: 2,
              overflowX: 'auto',
              overflowY: 'hidden',
              scrollSnapType: 'x mandatory',
              scrollBehavior: 'smooth',
              pb: 2,
              // 隐藏滚动条但保留功能
              '&::-webkit-scrollbar': { height: 6 },
              '&::-webkit-scrollbar-track': { background: 'transparent' },
              '&::-webkit-scrollbar-thumb': {
                background: '#E8DDC4',
                borderRadius: 3,
              },
              '&::-webkit-scrollbar-thumb:hover': { background: '#D4C5A3' },
            }}
          >
            {skills.map((skill) => (
              <SkillCarouselCard
                key={`${skill.repoName}-${skill.rank}`}
                item={skill}
              />
            ))}
          </Box>

          {/* 底部：分页指示点 + Prev/Next 按钮 */}
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              mt: 2,
              px: 1,
            }}
          >
            {/* 分页指示点（最多显示 10 个圆点） */}
            <Box sx={{ display: 'flex', gap: 0.75, alignItems: 'center' }}>
              {skills.slice(0, 10).map((_, i) => (
                <Box
                  key={i}
                  onClick={() => {
                    const el = scrollRef.current;
                    if (!el) return;
                    el.scrollTo({ left: i * (220 + 16), behavior: 'smooth' });
                  }}
                  sx={{
                    width: i === activeIndex ? 20 : 8,
                    height: 8,
                    borderRadius: 4,
                    backgroundColor:
                      i === activeIndex ? '#E89A2D' : '#E8DDC4',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease',
                    '&:hover': { backgroundColor: '#F4C95D' },
                  }}
                />
              ))}
              {skills.length > 10 && (
                <Typography variant="caption" sx={{ color: '#8A7556', ml: 1 }}>
                  共 {skills.length} 项
                </Typography>
              )}
            </Box>

            {/* Prev / Next 按钮 */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <IconButton
                onClick={() => scrollBy(-1)}
                size="small"
                sx={{
                  color: '#8A7556',
                  '&:hover': { color: '#E89A2D', bgcolor: 'rgba(244, 201, 93, 0.15)' },
                }}
              >
                <ChevronLeftIcon fontSize="small" />
                <Typography variant="caption" sx={{ fontWeight: 600 }}>
                  Prev
                </Typography>
              </IconButton>
              <IconButton
                onClick={() => scrollBy(1)}
                size="small"
                sx={{
                  color: '#8A7556',
                  '&:hover': { color: '#E89A2D', bgcolor: 'rgba(244, 201, 93, 0.15)' },
                }}
              >
                <Typography variant="caption" sx={{ fontWeight: 600 }}>
                  Next
                </Typography>
                <ChevronRightIcon fontSize="small" />
              </IconButton>
            </Box>
          </Box>
        </Box>
      )}
    </Box>
  );
}
