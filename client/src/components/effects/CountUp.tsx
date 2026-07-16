/**
 * CountUp —— 数字滚动动效
 * 进入视口（或 mount 后）从 0 缓动到目标值。尊重 prefers-reduced-motion 时直接显示终值。
 */
import { useEffect, useRef, useState } from 'react';

interface CountUpProps {
  value: number;
  /** 动画时长 ms */
  duration?: number;
  /** 后缀（如 k） */
  suffix?: string;
  style?: React.CSSProperties;
  className?: string;
}

export default function CountUp({ value, duration = 1200, suffix = '', style, className }: CountUpProps) {
  const [display, setDisplay] = useState(0);
  const started = useRef(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches) {
      setDisplay(value);
      return;
    }
    if (started.current) return;
    started.current = true;

    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      // easeOutCubic
      const eased = 1 - Math.pow(1 - p, 3);
      setDisplay(Math.round(value * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, duration]);

  return (
    <span className={className} style={style}>
      {display}
      {suffix}
    </span>
  );
}
