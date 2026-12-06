import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";

import { ThemeSync } from "@/components/theme-toggle";
import { THEME_COLOR, THEME_COOKIE } from "@/lib/theme";

import "./globals.css";

/* 字体全部自托管：构建时不依赖外网，也不把请求发给第三方。
   Space Grotesk（几何展示面）+ JetBrains Mono（工程等宽）+ Chakra Petch（方切标签面）。
   中日韩字形走系统中文字体栈，避免几 MB 的 CJK 字体拖慢首屏。 */
const spaceGrotesk = localFont({
  src: "./fonts/space-grotesk-latin.woff2",
  weight: "300 700",
  variable: "--font-space",
  display: "swap",
  fallback: ["PingFang SC", "Microsoft YaHei", "sans-serif"],
});

const jetBrainsMono = localFont({
  src: "./fonts/jetbrains-mono-latin.woff2",
  weight: "400 700",
  variable: "--font-jetbrains",
  display: "swap",
  fallback: ["Consolas", "Menlo", "monospace"],
});

const chakraPetch = localFont({
  src: [
    { path: "./fonts/chakra-petch-400-latin.woff2", weight: "400", style: "normal" },
    { path: "./fonts/chakra-petch-500-latin.woff2", weight: "500", style: "normal" },
    { path: "./fonts/chakra-petch-600-latin.woff2", weight: "600", style: "normal" },
  ],
  variable: "--font-chakra",
  display: "swap",
  fallback: ["Space Grotesk", "sans-serif"],
});

const siteUrl = process.env.SITE_URL ?? "http://localhost:3000";

/* 页面数据全部来自后端的实时读取（列表接口是 POST，无法被 fetch 缓存），
   因此允许导航时阻塞到数据就绪，由 loading.tsx 承担骨架屏。 */
export const instant = false;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "IKNOW · 代码笔记",
    template: "%s · IKNOW",
  },
  description:
    "一个以代码为主的工程笔记库：框架拆解、踩坑记录、可复用的模式与结论。",
  keywords: ["前端", "后端", "Node.js", "Next.js", "FastAPI", "TypeScript", "工程笔记"],
  authors: [{ name: "wayne" }],
  openGraph: {
    type: "website",
    siteName: "IKNOW",
    locale: "zh_CN",
    title: "IKNOW · 代码笔记",
    description: "以代码为主的工程笔记库：框架拆解、踩坑记录与可复用的模式。",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: THEME_COLOR.light,
  colorScheme: "light dark",
  width: "device-width",
  initialScale: 1,
};

/* 首帧前定主题：内联脚本在解析阶段同步执行，早于任何绘制，
   因此深色用户不会看到"先白后黑"。默认（无 cookie）即浅色。
   这里刻意不在 <html> 上写 data-theme —— 属性交给脚本管理，
   React 不去碰它，就不会出现水合时把主题改回去的问题。 */
const themeScript = `(function(){try{var m=document.cookie.match(/(?:^|;\\s*)${THEME_COOKIE}=(dark|light)/);var t=m?m[1]:"light";document.documentElement.dataset.theme=t;var e=document.querySelector('meta[name="theme-color"]');if(e)e.setAttribute("content",t==="dark"?"${THEME_COLOR.dark}":"${THEME_COLOR.light}");}catch(_){}})();`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="zh-CN"
      suppressHydrationWarning
      className={`${spaceGrotesk.variable} ${jetBrainsMono.variable} ${chakraPetch.variable}`}
    >
      <body className="min-h-dvh bg-void text-ink antialiased">
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <ThemeSync />
        {children}
      </body>
    </html>
  );
}
