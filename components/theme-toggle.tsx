"use client";

import { useEffect } from "react";

import { THEME_COLOR, THEME_COOKIE, type Theme } from "@/lib/theme";

const ONE_YEAR = 60 * 60 * 24 * 365;

function currentTheme(): Theme {
  const attr = document.documentElement.dataset.theme;
  if (attr === "dark" || attr === "light") return attr;
  return readCookieTheme();
}

function applyTheme(next: Theme) {
  const root = document.documentElement;

  // 只在切换瞬间开启全局过渡，平时不挂 transition，避免拖累滚动
  root.classList.add("is-theme-swapping");
  root.dataset.theme = next;
  document.cookie = `${THEME_COOKIE}=${next}; path=/; max-age=${ONE_YEAR}; samesite=lax`;

  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", THEME_COLOR[next]);

  window.setTimeout(() => root.classList.remove("is-theme-swapping"), 320);
}

function readCookieTheme(): Theme {
  const match = document.cookie.match(/(?:^|;\s*)ik_theme=(dark|light)/);
  return match?.[1] === "dark" ? "dark" : "light";
}

/**
 * 兜底同步：首帧前的内联脚本已设过主题，这里只在"属性缺失"时补一次
 * （例如服务端重定向导致文档被替换、内联脚本没来得及执行的情况）。
 */
export function ThemeSync() {
  useEffect(() => {
    if (document.documentElement.dataset.theme) return;
    applyTheme(readCookieTheme());
  }, []);

  return null;
}

/**
 * 深浅主题切换。
 * 外观完全由 CSS 依据 html[data-theme] 决定，组件本身不持有主题状态，
 * 因此不存在水合不一致，也不需要首屏注入脚本。
 */
export function ThemeToggle({ className = "" }: { className?: string }) {
  // 深色用户进入时把浏览器 UI 的主题色也同步一次（移动端地址栏）
  useEffect(() => {
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", THEME_COLOR[currentTheme()]);
  }, []);

  return (
    <button
      type="button"
      onClick={() => applyTheme(currentTheme() === "dark" ? "light" : "dark")}
      aria-label="切换深浅主题"
      title="切换深浅主题"
      className={`theme-toggle group relative flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-dim transition-colors hover:bg-panel-2 hover:text-ink ${className}`}
    >
      <svg
        viewBox="0 0 24 24"
        className="i-sun h-[17px] w-[17px]"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="4.2" />
        <path d="M12 2.4v2.2M12 19.4v2.2M2.4 12h2.2M19.4 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M18.7 5.3l-1.6 1.6M6.9 17.1l-1.6 1.6" />
      </svg>
      <svg
        viewBox="0 0 24 24"
        className="i-moon h-[17px] w-[17px]"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M20.2 14.6A8.6 8.6 0 0 1 9.4 3.8a8.6 8.6 0 1 0 10.8 10.8Z" />
      </svg>
    </button>
  );
}
