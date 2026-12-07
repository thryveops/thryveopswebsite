"use client";

import { useEffect, useRef, useState } from "react";

/**
 * A real website rendered at desktop width and scaled down into a browser frame.
 * The iframe only loads once the frame is near the viewport.
 */
export function LivePreview({
  url,
  title,
  width = 1280,
  height = 820,
  className = "",
  chrome = true,
  eager = false,
}: {
  url: string;
  title: string;
  width?: number;
  height?: number;
  className?: string;
  chrome?: boolean;
  eager?: boolean;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);
  const [near, setNear] = useState(eager);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setScale(e.contentRect.width / width));
    ro.observe(el);
    let io: IntersectionObserver | undefined;
    if (!eager) {
      io = new IntersectionObserver(
        ([e]) => {
          if (e.isIntersecting) {
            setNear(true);
            io?.disconnect();
          }
        },
        { rootMargin: "300px" },
      );
      io.observe(el);
    }
    return () => {
      ro.disconnect();
      io?.disconnect();
    };
  }, [width, eager]);

  const host = url.replace(/^https?:\/\//, "").replace(/\/$/, "");

  return (
    <div className={`overflow-hidden rounded-xl border border-line bg-ink-2 ${className}`}>
      {chrome && (
        <div className="flex items-center gap-2 border-b border-line bg-ink-3/70 px-3 py-2">
          <span className="flex gap-1.5" aria-hidden="true">
            <i className="size-2 rounded-full bg-white/20" />
            <i className="size-2 rounded-full bg-white/20" />
            <i className="size-2 rounded-full bg-white/20" />
          </span>
          <span className="mx-auto max-w-[70%] truncate rounded-md bg-white/5 px-3 py-0.5 text-[0.65rem] text-fog">
            {host}
          </span>
        </div>
      )}
      <div ref={box} className="relative w-full overflow-hidden" style={{ aspectRatio: `${width} / ${height}` }}>
        <div
          className={`absolute inset-0 animate-pulse bg-gradient-to-br from-ink-3 to-ink-2 transition-opacity duration-700 ${loaded ? "opacity-0" : "opacity-100"}`}
          aria-hidden="true"
        />
        {near && scale > 0 && (
          <iframe
            src={url}
            title={title}
            loading="lazy"
            tabIndex={-1}
            aria-hidden="true"
            onLoad={() => setLoaded(true)}
            className="pointer-events-none absolute left-0 top-0 origin-top-left border-0"
            style={{ width, height, transform: `scale(${scale})` }}
          />
        )}
      </div>
    </div>
  );
}
