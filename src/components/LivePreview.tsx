"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

/** Still screenshot of a site, saved in /public/shots (1280×1120, WebP). */
export function shotFor(url: string) {
  const slug = url
    .replace(/^https?:\/\//, "")
    .replace(/\/$/, "")
    .replace(/[^a-z0-9]+/gi, "-")
    .toLowerCase();
  return `/shots/${slug}.webp`;
}

// Live sites only on a computer (mouse + wide screen). Every live preview is a
// whole desktop website running inside the page; a handful of them is enough
// to make a phone run out of memory and reload the tab, so phones get the
// still screenshot instead.
const LIVE_QUERY =
  "(min-width: 768px) and (hover: hover) and (pointer: fine)";
const subscribe = (cb: () => void) => {
  const mq = window.matchMedia(LIVE_QUERY);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};
const canRunLive = () => window.matchMedia(LIVE_QUERY).matches;

/**
 * A website rendered at desktop width and scaled down into a browser frame.
 * Always shows a screenshot first. On a computer the real site loads on top
 * once the frame is close to the screen, and is unloaded again when it
 * scrolls far away, so only a few run at once.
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
  const live = useSyncExternalStore(subscribe, canRunLive, () => false);
  const [scale, setScale] = useState(0);
  const [near, setNear] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const el = box.current;
    if (!el || !live) return;
    const ro = new ResizeObserver(([e]) =>
      setScale(e.contentRect.width / width),
    );
    ro.observe(el);
    const io = new IntersectionObserver(
      ([e]) => {
        setNear(e.isIntersecting);
        if (!e.isIntersecting) setLoaded(false);
      },
      { rootMargin: eager ? "100% 100%" : "300px 400px" },
    );
    io.observe(el);
    return () => {
      ro.disconnect();
      io.disconnect();
    };
  }, [width, eager, live]);

  const host = url.replace(/^https?:\/\//, "").replace(/\/$/, "");

  return (
    <div
      className={`overflow-hidden rounded-xl border border-line bg-ink-2 ${className}`}
    >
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
      <div
        ref={box}
        className="relative w-full overflow-hidden"
        style={{ aspectRatio: `${width} / ${height}` }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={shotFor(url)}
          alt=""
          loading={eager ? "eager" : "lazy"}
          decoding="async"
          className="absolute inset-0 size-full object-cover object-top"
        />
        {live && near && scale > 0 && (
          <iframe
            src={url}
            title={title}
            loading="lazy"
            tabIndex={-1}
            aria-hidden="true"
            onLoad={() => setLoaded(true)}
            className={`pointer-events-none absolute left-0 top-0 origin-top-left border-0 transition-opacity duration-700 ${loaded ? "opacity-100" : "opacity-0"}`}
            style={{ width, height, transform: `scale(${scale})` }}
          />
        )}
      </div>
    </div>
  );
}
