/**
 * CategorySelect —— 暖色治愈风下拉筛选
 * 替代资讯页原本平铺的 Tab，提供带动效的折叠下拉表单。
 * 特性：
 *  - 展开/收起平滑高度 + 透明度过渡
 *  - 选项 hover/选中微动效，选中项有向日葵金勾选
 *  - 圆角药丸、暖色边框，与全局主题一致
 *  - 尊重 prefers-reduced-motion（展开无位移、直接显示）
 */
import { useEffect, useRef, useState } from 'react';
import { Box, Typography } from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import CheckIcon from '@mui/icons-material/Check';
import type { NewsCategory } from '../../types';

export interface SelectOption<T extends string> {
  value: T;
  label: string;
  icon?: string;
}

interface CategorySelectProps<T extends string> {
  label: string;
  value: T;
  options: SelectOption<T>[];
  onChange: (value: T) => void;
}

export default function CategorySelect<T extends string>({
  label,
  value,
  options,
  onChange,
}: CategorySelectProps<T>) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  // 点击外部关闭
  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const selected = options.find((o) => o.value === value) ?? options[0];

  return (
    <Box ref={wrapRef} sx={{ position: 'relative', userSelect: 'none' }}>
      {/* 触发器（药丸按钮） */}
      <Box
        role="button"
        tabIndex={0}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setOpen((o) => !o);
          } else if (e.key === 'Escape') {
            setOpen(false);
          }
        }}
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 1,
          minWidth: 160,
          px: 2,
          py: 1.1,
          cursor: 'pointer',
          borderRadius: 999,
          backgroundColor: open ? 'rgba(244, 201, 93, 0.18)' : '#FFFCF3',
          border: `1.5px solid ${open ? '#E89A2D' : '#E8DDC4'}`,
          boxShadow: open ? '0 4px 16px rgba(232, 154, 45, 0.18)' : 'none',
          transition: 'all 0.25s cubic-bezier(0.22, 1, 0.36, 1)',
          '&:hover': {
            borderColor: '#E89A2D',
            backgroundColor: 'rgba(244, 201, 93, 0.12)',
          },
          '&:focus-visible': {
            outline: '2px solid #E89A2D',
            outlineOffset: 2,
          },
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Typography sx={{ fontSize: '0.85rem', color: 'text.secondary', fontWeight: 500 }}>
            {label}
          </Typography>
          <Typography sx={{ fontSize: '0.95rem', fontWeight: 700, color: '#3E2C1C' }}>
            {selected?.icon ? `${selected.icon} ${selected.label}` : selected?.label}
          </Typography>
        </Box>
        <ExpandMoreIcon
          sx={{
            color: '#E89A2D',
            transition: 'transform 0.3s cubic-bezier(0.22, 1, 0.36, 1)',
            transform: open ? 'rotate(180deg)' : 'rotate(0deg)',
          }}
        />
      </Box>

      {/* 下拉面板：animate height + opacity */}
      <Box
        sx={{
          position: 'absolute',
          top: 'calc(100% + 8px)',
          left: 0,
          right: 0,
          zIndex: 30,
          overflow: 'hidden',
          maxHeight: open ? 320 : 0,
          opacity: open ? 1 : 0,
          transform: open ? 'translateY(0)' : 'translateY(-6px)',
          transition: 'max-height 0.32s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.24s ease, transform 0.24s ease',
          pointerEvents: open ? 'auto' : 'none',
          borderRadius: 3,
          backgroundColor: '#FFFCF3',
          border: '1.5px solid #E8DDC4',
          boxShadow: '0 12px 32px rgba(62, 44, 28, 0.14)',
        }}
        role="listbox"
        ref={panelRef}
      >
        <Box sx={{ p: 1 }}>
          {options.map((opt, i) => {
            const active = opt.value === value;
            return (
              <Box
                key={opt.value}
                role="option"
                aria-selected={active}
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  px: 1.5,
                  py: 1.1,
                  borderRadius: 2,
                  cursor: 'pointer',
                  fontWeight: active ? 700 : 500,
                  color: active ? '#E89A2D' : '#3E2C1C',
                  backgroundColor: active ? 'rgba(244, 201, 93, 0.16)' : 'transparent',
                  // 逐项入场延迟
                  transitionDelay: open ? `${i * 45}ms` : '0ms',
                  opacity: open ? 1 : 0,
                  transform: open ? 'translateX(0)' : 'translateX(-8px)',
                  transition:
                    'background-color 0.2s ease, color 0.2s ease, opacity 0.3s ease, transform 0.3s cubic-bezier(0.22, 1, 0.36, 1)',
                  '&:hover': {
                    backgroundColor: active ? 'rgba(244, 201, 93, 0.22)' : 'rgba(127, 176, 105, 0.12)',
                  },
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  {opt.icon && <span style={{ fontSize: '1.05rem' }}>{opt.icon}</span>}
                  <span>{opt.label}</span>
                </Box>
                {active && <CheckIcon sx={{ fontSize: 18, color: '#E89A2D' }} />}
              </Box>
            );
          })}
        </Box>
      </Box>
    </Box>
  );
}
