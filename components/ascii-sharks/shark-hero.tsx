"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useRef, useState } from "react";
import type { AsciiSharksOptions } from "./AsciiSharksEngine.js";

/**
 * 首页首屏背景：鲨鱼 ASCII 动画铺满整屏。
 *
 * 几处处理都是为了让首屏别卡：
 * 1. 只在客户端挂载，服务端渲染同色占位块，静态导出时不会闪白；
 * 2. 浏览器空闲后再加动画，先让文字和按钮出来；
 * 3. 滚出视口就暂停，别在后台空转；
 * 4. options 用 useMemo 固定引用，父组件重渲染时不会把状态机重来一遍。
 */
const AsciiSharks = dynamic(() => import("./AsciiSharks").then((mod) => mod.AsciiSharks), {
  ssr: false,
  loading: () => <div className="h-full w-full bg-black" />,
});

// 组件根节点是数据采集用的 div，真正渲染动画的容器在它里面
const SURFACE_SELECTOR = "[data-motion-component] > [data-motion-surface]";

export function SharkHero({ options, className }: { options?: AsciiSharksOptions; className?: string }) {
  const host = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);
  const [surface, setSurface] = useState<HTMLElement | null>(null);

  useEffect(() => {
    const idle = window.requestIdleCallback?.bind(window) ?? ((cb: () => void) => setTimeout(cb, 200));
    idle(() => setMounted(true));
  }, []);

  // useEffect 在同一棵树上按声明顺序执行，这里能拿到上一步刚挂上去的容器
  useEffect(() => {
    setSurface(host.current?.querySelector<HTMLElement>(SURFACE_SELECTOR) ?? null);
  }, [mounted]);

  useEffect(() => {
    const node = host.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.01 });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  // 动画容器默认撑成 880px 固定高度，这里让它贴满首屏
  useEffect(() => {
    if (!surface) return;
    const sync = () => {
      surface.style.height = "100%";
    };
    sync();
    const observer = new ResizeObserver(sync);
    observer.observe(surface.parentElement ?? surface);
    return () => observer.disconnect();
  }, [surface]);

  const liveOptions = useMemo(() => ({ ...options, paused: !visible }), [options, visible]);

  return (
    <div ref={host} className={className}>
      {mounted ? <AsciiSharks options={liveOptions} className="h-full w-full" /> : <div className="h-full w-full bg-black" />}
    </div>
  );
}
