/**
 * MouseAura —— 全局鼠标互动光晕背景
 * 在所有页面背景上叠加一层随鼠标移动的暖色水彩光晕：
 *  - 主光晕柔顺跟随鼠标（带惯性缓动）
 *  - 两个副光晕以不同速度轻微视差偏移，营造水彩流动感
 *  - 仅在 .layout-root 范围内渲染（不覆盖 Navbar/Footer 固定层之上造成突兀）
 *  - 尊重 prefers-reduced-motion：开启时不监听移动、光晕静态居中
 *  - pointer-events:none，不拦截任何交互
 */
import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

export default function MouseAura() {
  const layerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const root = document.querySelector('.layout-root') as HTMLElement | null;
    if (!root) return;

    function rectCenter() {
      const r = root!.getBoundingClientRect();
      return { x: r.width / 2, y: r.height / 2 };
    }

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const reduced = mq.matches;

    const layer = document.createElement('div');
    layer.className = 'mouse-aura-layer';
    layer.style.cssText =
      'position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:0;';
    root.insertBefore(layer, root.firstChild);
    layerRef.current = layer;

    // 三个光晕节点
    const make = (size: number, color: string) => {
      const s = document.createElement('span');
      s.style.cssText = `position:absolute;width:${size}px;height:${size}px;margin:${-size / 2}px 0 0 ${-size / 2}px;border-radius:50%;background:radial-gradient(circle, ${color} 0%, transparent 70%);filter:blur(40px);will-change:transform;transition:opacity 0.4s ease;opacity:0;`;
      layer.appendChild(s);
      return s;
    };
    const auraMain = make(520, 'rgba(244, 201, 93, 0.22)'); // 向日葵金
    const auraGreen = make(420, 'rgba(127, 176, 105, 0.16)'); // 叶绿
    const auraOrange = make(360, 'rgba(232, 154, 45, 0.12)'); // 花心橙

    const show = () => {
      auraMain.style.opacity = '1';
      auraGreen.style.opacity = '1';
      auraOrange.style.opacity = '1';
    };

    const target = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const pos = { x: target.x, y: target.y };
    const posGreen = { x: target.x, y: target.y };
    const posOrange = { x: target.x, y: target.y };
    let active = false;

    const onMove = (e: MouseEvent) => {
      const rect = root.getBoundingClientRect();
      target.x = e.clientX - rect.left;
      target.y = e.clientY - rect.top;
      if (!active) {
        active = true;
        show();
      }
    };

    if (!reduced) {
      window.addEventListener('mousemove', onMove, { passive: true });
    } else {
      // 减弱动态：静态居中展示
      const c = rectCenter();
      target.x = c.x;
      target.y = c.y;
      show();
    }

    let raf = 0;
    const tick = () => {
      // 缓动跟随
      pos.x += (target.x - pos.x) * 0.08;
      pos.y += (target.y - pos.y) * 0.08;
      // 副光晕不同速率，制造视差
      posGreen.x += (target.x * 0.7 - posGreen.x) * 0.05;
      posGreen.y += (target.y * 1.15 - posGreen.y) * 0.05;
      posOrange.x += (target.x * 1.2 - posOrange.x) * 0.035;
      posOrange.y += (target.y * 0.85 - posOrange.y) * 0.035;

      auraMain.style.transform = `translate(${pos.x}px, ${pos.y}px)`;
      auraGreen.style.transform = `translate(${posGreen.x}px, ${posGreen.y}px)`;
      auraOrange.style.transform = `translate(${posOrange.x}px, ${posOrange.y}px)`;

      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    const onLeave = () => {
      active = false;
      auraMain.style.opacity = '0';
      auraGreen.style.opacity = '0';
      auraOrange.style.opacity = '0';
    };
    root.addEventListener('mouseleave', onLeave);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('mousemove', onMove);
      root.removeEventListener('mouseleave', onLeave);
      layer.remove();
    };
  }, []);

  return createPortal(null, document.body);
}
