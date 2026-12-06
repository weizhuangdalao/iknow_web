/**
 * 富文本正文处理。
 *
 * 后端的 content 是编辑器产出的 HTML（<p>/<img>/<pre> 等），不是 Markdown。
 * 这里做四件服务端就能完成的事：
 * 1. 基础净化：去掉 <script>/<style>/内联事件/javascript: 协议
 * 2. 把 /static 资源换成可访问的 origin
 * 3. 给 h2/h3 注入稳定 id，并抽出一份目录（TOC）
 * 4. 统计字数，估算阅读时长
 */

import { resolveMediaUrl } from "./api";

export type TocItem = {
  id: string;
  text: string;
  level: 2 | 3;
};

export type PreparedArticle = {
  html: string;
  toc: TocItem[];
  charCount: number;
  readingMinutes: number;
  plainText: string;
};

const ENTITY_MAP: Record<string, string> = {
  "&nbsp;": " ",
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
  "&quot;": '"',
  "&#39;": "'",
};

function sanitize(html: string): string {
  return html
    .replace(/<\s*(script|style|object|embed|form|input)\b[\s\S]*?<\s*\/\s*\1\s*>/gi, "")
    .replace(/<\s*(script|style|object|embed|form|input)\b[^>]*\/?>/gi, "")
    .replace(/\son[a-z]+\s*=\s*"[^"]*"/gi, "")
    .replace(/\son[a-z]+\s*=\s*'[^']*'/gi, "")
    .replace(/\son[a-z]+\s*=\s*[^\s>]+/gi, "")
    .replace(/javascript:/gi, "");
}

function rewriteAssets(html: string): string {
  return html.replace(
    /(src|href|data-href)\s*=\s*"([^"]+)"/gi,
    (match, attr: string, url: string) => {
      const next = resolveMediaUrl(url);
      return `${attr}="${next}"`;
    },
  );
}

export function htmlToText(html: string): string {
  return html
    .replace(/<\s*br\s*\/?>/gi, " ")
    .replace(/<\s*\/\s*(p|div|li|h[1-6]|tr)\s*>/gi, " ")
    .replace(/<[^>]+>/g, "")
    .replace(/&[a-z#0-9]+;/gi, (entity) => ENTITY_MAP[entity.toLowerCase()] ?? " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** 中英混排的 slug：保留中日韩字符，其余转小写连字符 */
export function slugify(text: string): string {
  const base = text
    .trim()
    .toLowerCase()
    .replace(/[\s\u3000]+/g, "-")
    .replace(/[^\p{Letter}\p{Number}\-_.]/gu, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
  return base || "section";
}

function countReadable(text: string): { charCount: number; readingMinutes: number } {
  const cjk = (text.match(/[\u3400-\u9fff\u3040-\u30ff\uac00-\ud7af]/g) ?? []).length;
  const latinWords = (text.replace(/[\u3400-\u9fff\u3040-\u30ff\uac00-\ud7af]/g, " ").match(/[A-Za-z0-9_#@$-]+/g) ?? [])
    .length;
  const charCount = text.replace(/\s/g, "").length;
  // 中文 ~380 字/分钟，英文 ~220 词/分钟
  const minutes = Math.max(1, Math.round(cjk / 380 + latinWords / 220));
  return { charCount, readingMinutes: minutes };
}

export function prepareArticle(rawHtml: string): PreparedArticle {
  const base = rewriteAssets(sanitize(rawHtml ?? ""));

  const used = new Set<string>();
  const toc: TocItem[] = [];

  const html = base.replace(
    /<h([23])([^>]*)>([\s\S]*?)<\/h\1>/gi,
    (_match, rawLevel: string, attrs: string, inner: string) => {
      const level = Number(rawLevel) as 2 | 3;
      const text = htmlToText(inner);
      if (!text) return _match;

      const existing = /\sid\s*=\s*"([^"]+)"/i.exec(attrs)?.[1];
      let id = existing ?? slugify(text);
      let suffix = 2;
      while (used.has(id)) id = `${slugify(text)}-${suffix++}`;
      used.add(id);

      if (toc.length < 24) toc.push({ id, text, level });

      const cleanAttrs = attrs.replace(/\sid\s*=\s*"[^"]*"/i, "");
      return `<h${level}${cleanAttrs} id="${id}">${inner}</h${level}>`;
    },
  );

  const plainText = htmlToText(html);
  return { html, toc, plainText, ...countReadable(plainText) };
}

export function excerptOf(html: string, length = 96): string {
  const text = htmlToText(html);
  return text.length > length ? `${text.slice(0, length)}…` : text;
}

/** 只统计字数与阅读时长（列表页用），不做标题注入，避免整篇 HTML 反复过正则 */
export function measureArticle(rawHtml: string): {
  charCount: number;
  readingMinutes: number;
  plainText: string;
} {
  const text = htmlToText(sanitize(rawHtml ?? ""));
  return { plainText: text, ...countReadable(text) };
}
