/**
 * 更新状态指示器
 * 根据 status 字段渲染不同颜色 Badge
 * updating=蓝色脉冲、success=绿色、failed=红色、idle=灰色
 */
import { Box, Typography, Tooltip, Chip } from '@mui/material';
import SyncIcon from '@mui/icons-material/Sync';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ErrorIcon from '@mui/icons-material/Error';
import ScheduleIcon from '@mui/icons-material/Schedule';
import dayjs from 'dayjs';
import 'dayjs/locale/zh-cn';
import relativeTime from 'dayjs/plugin/relativeTime';
import type { UpdateStatus as UpdateStatusType } from '../../types';

// 初始化 dayjs 插件
dayjs.extend(relativeTime);
dayjs.locale('zh-cn');

interface UpdateStatusProps {
  status: UpdateStatusType | null;
}

export default function UpdateStatus({ status }: UpdateStatusProps) {
  if (!status) {
    return null;
  }

  // 根据状态选择图标和颜色
  const getStatusConfig = () => {
    switch (status.status) {
      case 'updating':
        return {
          icon: <SyncIcon sx={{ animation: 'spin 1s linear infinite', '@keyframes spin': { '0%': { transform: 'rotate(0deg)' }, '100%': { transform: 'rotate(360deg)' } } }} />,
          color: '#3b82f6' as const,
          label: '更新中',
          bgColor: 'rgba(59, 130, 246, 0.12)',
        };
      case 'success':
        return {
          icon: <CheckCircleIcon />,
          color: '#10b981' as const,
          label: '已更新',
          bgColor: 'rgba(16, 185, 129, 0.12)',
        };
      case 'failed':
        return {
          icon: <ErrorIcon />,
          color: '#ef4444' as const,
          label: '更新失败',
          bgColor: 'rgba(239, 68, 68, 0.12)',
        };
      default:
        return {
          icon: <ScheduleIcon />,
          color: '#64748b' as const,
          label: '待更新',
          bgColor: 'rgba(100, 116, 139, 0.12)',
        };
    }
  };

  const config = getStatusConfig();

  // 格式化最近更新时间（相对时间）
  const lastUpdateText = status.lastUpdate
    ? dayjs(status.lastUpdate).fromNow()
    : '暂无';

  // 格式化下次更新时间
  const nextUpdateText = status.nextUpdate
    ? dayjs(status.nextUpdate).format('MM-DD HH:mm')
    : '未知';

  return (
    <Tooltip
      title={
        <Box sx={{ p: 0.5 }}>
          <Typography variant="caption" display="block">
            最近更新: {lastUpdateText}
          </Typography>
          <Typography variant="caption" display="block">
            下次更新: {nextUpdateText}
          </Typography>
          <Typography variant="caption" display="block">
            技能: {status.skillsCount} 条 | 资讯: {status.newsCount} 条
          </Typography>
          {status.errorMessage && (
            <Typography variant="caption" display="block" sx={{ color: '#f87171', mt: 0.5 }}>
              错误: {status.errorMessage}
            </Typography>
          )}
        </Box>
      }
      arrow
    >
      <Chip
        icon={config.icon}
        label={config.label}
        size="small"
        sx={{
          color: config.color,
          bgcolor: config.bgColor,
          border: `1px solid ${config.color}40`,
          fontWeight: 500,
          '& .MuiChip-icon': {
            color: config.color,
          },
        }}
      />
    </Tooltip>
  );
}
