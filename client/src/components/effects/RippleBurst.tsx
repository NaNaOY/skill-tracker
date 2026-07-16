/**
 * RippleBurst —— 鼠标点击水彩光斑动效
 * 在 document 上监听 click，于点击坐标生成一圈柔和的暖色光斑扩散动画。
 * - 纯装饰：pointer-events:none，不拦截任何交互
 * - 尊重系统「减弱动态效果」偏好（prefers-reduced-motion 时完全禁用）
 * - 单次动效约 650ms 后自动移除 DOM 节点
 */
import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

const COLORS = ['#F4C95D', '#E89A2D', '#7FB069', '#FBC97A'];

export default function RippleBurst() {
  const layerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    // 尊重用户减弱动态偏好
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches) return;

    const layer = document.createElement('div');
    layer.style.cssText =
      'position:fixed;inset:0;pointer-events:none;z-index:9999;overflow:hidden;';
    document.body.appendChild(layer);
    layerRef.current = layer;

    let seed = 0;
    const onClick = (e: MouseEvent) => {
      if (e.target instanceof HTMLElement && e.target.closest('a, button, [role="button"]')) {
        // 链接/按钮自身已有反馈，仍保留视觉波纹但更克制
      }
      const x = e.clientX;
      const y = e.clientY;

      // 主波纹
      const ring = document.createElement('span');
      const size = 14;
      ring.style.cssText = `position:fixed;left:${x}px;top:${y}px;width:${size}px;height:${size}px;margin:-7px 0 0 -7px;border-radius:50%;border:2px solid ${COLORS[seed % COLORS.length]};opacity:0.9;pointer-events:none;transform:scale(1);transition:transform 650ms cubic-bezier(0.22,1,0.36,1),opacity 650ms ease;`;
      layer.appendChild(ring);
      // 触发动画
      requestAnimationFrame(() => {
        ring.style.transform = 'scale(11)';
        ring.style.opacity = '0';
      });
      setTimeout(() => ring.remove(), 700);

      // 散落小点
      const dots = 5;
      for (let i = 0; i < dots; i++) {
        const dot = document.createElement('span');
        const d = 6 + Math.random() * 6;
        const angle = (Math.PI * 2 * i) / dots + Math.random() * 0.5;
        const dist = 28 + Math.random() * 36;
        const dx = Math.cos(angle) * dist;
        const dy = Math.sin(angle) * dist;
        dot.style.cssText = `position:fixed;left:${x}px;top:${y}px;width:${d}px;height:${d}px;margin:${-d / 2}px 0 0 ${-d / 2}px;border-radius:50%;background:${COLORS[(seed + i) % COLORS.length]};opacity:0.85;pointer-events:none;transition:transform 600ms cubic-bezier(0.22,1,0.36,1),opacity 600ms ease;`;
        layer.appendChild(dot);
        requestAnimationFrame(() => {
          dot.style.transform = `translate(${dx}px,${dy}px) scale(0.2)`;
          dot.style.opacity = '0';
        });
        setTimeout(() => dot.remove(), 650);
      }

      seed++;
    };

    window.addEventListener('click', onClick, { passive: true });
    return () => {
      window.removeEventListener('click', onClick);
      layer.remove();
    };
  }, []);

  // 该组件不渲染任何可见 DOM（动效节点直接挂载到 body），用 portal 占位避免告警
  return createPortal(null, document.body);
}
