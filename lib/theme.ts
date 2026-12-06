/** 主题相关的纯常量与判定，客户端组件也可以安全引用（不触碰 next/headers） */

export type Theme = "light" | "dark";

/** 默认主题：浅色 */
export const DEFAULT_THEME: Theme = "light";

/** 持久化用的 cookie 名（客户端可写，服务端可读） */
export const THEME_COOKIE = "ik_theme";

/** 顶栏 / 浏览器 UI 的主题色：与画布保持同一枚纯色 */
export const THEME_COLOR: Record<Theme, string> = {
  light: "#ffffff",
  dark: "#000000",
};

export function isTheme(value: unknown): value is Theme {
  return value === "light" || value === "dark";
}
