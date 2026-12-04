"use client";

import { useEffect } from "react";

/**
 * Scroll-linked motion for the Sundown Society page. Writes two CSS variables
 * onto the page root and lets CSS do the rest:
 *   --sd-scroll    0 → 1 across the first screen (the hero sun sinks with it)
 *   --sd-progress  0 → 1 across the whole page (the top progress bar)
 * One passive listener, batched into requestAnimationFrame.
 */
export function SundownFx() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>(".sundown");
    if (!root) return;
    let frame = 0;

    const update = () => {
      frame = 0;
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      root.style.setProperty("--sd-scroll", Math.min(1, y / window.innerHeight).toFixed(3));
      root.style.setProperty("--sd-progress", max > 0 ? (y / max).toFixed(4) : "0");
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return <div className="sd-progress" aria-hidden="true" />;
}
