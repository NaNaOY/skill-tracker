/**
 * 分类筛选 Tab
 * 全部/新闻/论文/项目，Tab 切换时通知父组件请求对应分类数据
 */
import { Tabs, Tab, Box } from '@mui/material';
import type { NewsCategory } from '../../types';

interface CategoryTabsProps {
  /** 当前选中的分类 */
  value: NewsCategory;
  /** 分类变更回调 */
  onChange: (category: NewsCategory) => void;
}

// 分类选项配置
const categories: { id: NewsCategory; label: string }[] = [
  { id: 'all', label: '全部' },
  { id: 'news', label: '新闻' },
  { id: 'paper', label: '论文' },
];

export default function CategoryTabs({ value, onChange }: CategoryTabsProps) {
  // 处理 Tab 切换
  const handleChange = (_event: React.SyntheticEvent, newValue: NewsCategory) => {
    onChange(newValue);
  };

  return (
    <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
      <Tabs
        value={value}
        onChange={handleChange}
        variant="scrollable"
        scrollButtons="auto"
        allowScrollButtonsMobile
        sx={{
          '& .MuiTab-root': {
            textTransform: 'none',
            fontWeight: 500,
            minHeight: 48,
          },
          '& .MuiTabs-indicator': {
            background: 'linear-gradient(90deg, #f4c95d, #e89a2d)',
            height: 3,
            borderRadius: 1.5,
          },
        }}
      >
        {categories.map((cat) => (
          <Tab
            key={cat.id}
            label={cat.label}
            value={cat.id}
            sx={{
              color: value === cat.id ? 'primary.main' : 'text.secondary',
              '&.Mui-selected': { color: 'primary.main' },
            }}
          />
        ))}
      </Tabs>
    </Box>
  );
}
