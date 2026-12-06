/**
 * 数据聚合层：把后端零散接口拼成页面真正需要的形状。
 *
 * 筛选与分页交给后端：
 * - 标签走 /blogs/list 的 `tag_ids`（后端已支持，多个标签为「任一命中」）
 * - 关键词走 /blogs/list 的 `title`（后端 LIKE 匹配标题）
 * - 分页直接用后端返回的 total / pages，不在前端切数组
 *
 * 这样文章量增长到几千篇也不会有"只扫到前 1000 篇"的截断问题。
 * 唯一保留全量快照的地方是详情页的上一篇/下一篇（需要时间轴上的邻居）。
 *
 * 读接口全部公开（后端已放开 /blogs 与 /tag），这里不带任何令牌。
 */

import { cache } from "react";

import { apiFetch, ApiError } from "./api";
import { measureArticle, prepareArticle } from "./content";
import type {
  Paged,
  Post,
  PostDetail,
  PostView,
  Tag,
  TagView,
} from "./types";

/** 列表页每页 12 篇，与 4 列网格对齐 */
const LIST_PAGE_SIZE = 12;
/** 首页只取最近 8 篇 */
const HOME_PAGE_SIZE = 8;
/** 详情页邻居用的快照分页 */
const SNAPSHOT_PAGE_SIZE = 100;
const MAX_SNAPSHOT_PAGES = 10;

function sortKey(post: Post): string {
  return post.published_at ?? post.created_at;
}

function toSummaryTags(tagIds: number[] | null, byId: Map<number, Tag>): Tag[] {
  return (tagIds ?? []).map((id) => byId.get(id)).filter((t): t is Tag => Boolean(t));
}

export function toPostView(post: Post, byId: Map<number, Tag>): PostView {
  const raw = measureArticle(post.content ?? "");
  const excerpt = post.summary?.trim() || truncate(raw.plainText, 110);
  return {
    id: post.id,
    title: post.title,
    summary: post.summary?.trim() || excerpt,
    excerpt,
    date: sortKey(post),
    updatedAt: post.updated_at,
    tags: toSummaryTags(post.tags, byId),
    readingMinutes: raw.readingMinutes,
    charCount: raw.charCount,
  };
}

function truncate(text: string, length: number): string {
  return text.length > length ? `${text.slice(0, length)}…` : text;
}

function toTagMap(tags: Tag[]): Map<number, Tag> {
  return new Map(tags.map((tag) => [tag.id, tag]));
}

/**
 * 标签全量：后端 GET /tag 直接返回完整数组（不分页）。
 * React cache：同一次渲染里被多处调用只请求一次。
 */
export const getAllTags = cache(async (): Promise<Tag[]> => {
  const tags = await apiFetch<Tag[]>("/tag");
  return Array.isArray(tags) ? tags : [];
});

export type PostPage = {
  items: PostView[];
  total: number;
  page: number;
  pageSize: number;
  pages: number;
};

/**
 * 单页文章：标签、关键词、分页全部由后端计算。
 * 参数用原始值，React cache 才能命中同一次渲染里的重复调用。
 */
export const fetchPostPage = cache(
  async (
    keyword: string,
    tagId: number | null,
    page: number,
    pageSize: number,
  ): Promise<PostPage> => {
    const body: Record<string, unknown> = {
      page,
      page_size: pageSize,
      is_published: true,
    };
    if (keyword) body.title = keyword;
    if (tagId !== null) body.tag_ids = [tagId];

    const [rawTags, data] = await Promise.all([
      getAllTags(),
      apiFetch<Paged<Post>>("/blogs/list", { method: "POST", body }),
    ]);

    const byId = toTagMap(rawTags);
    const list = Array.isArray(data.list) ? data.list : [];

    return {
      items: list.map((post) => toPostView(post, byId)),
      total: data.total ?? 0,
      page: data.page ?? page,
      pageSize: data.page_size ?? pageSize,
      pages: data.pages ?? 0,
    };
  },
);

/**
 * 每个标签下的文章数（已发布）。
 *
 * /tag 不返回计数，而列表接口的 total 会跟随 tag_ids 变化，
 * 因此按标签各发一个 `page_size=1` 的请求取 total——标签量很小（目前 4 个），
 * 并行后只多一个往返，比全量扫描所有文章便宜得多。
 */
const getTagCounts = cache(async (): Promise<Map<number, number>> => {
  const tags = await getAllTags();

  const results = await Promise.allSettled(
    tags.map(async (tag) => {
      const data = await apiFetch<Paged<Post>>("/blogs/list", {
        method: "POST",
        body: {
          page: 1,
          page_size: 1,
          is_published: true,
          tag_ids: [tag.id],
        },
      });
      return [tag.id, data.total ?? 0] as const;
    }),
  );

  const counts = new Map<number, number>();
  for (const result of results) {
    if (result.status === "fulfilled") {
      const [id, total] = result.value;
      counts.set(id, total);
    }
  }
  return counts;
});

/** 带文章数的标签，按文章数倒序（计数失败时退化为 0，不影响页面其余部分） */
export const getTagsWithCounts = cache(async (): Promise<TagView[]> => {
  const [tags, counts] = await Promise.all([getAllTags(), getTagCounts()]);

  return tags
    .map((tag) => ({ ...tag, count: counts.get(tag.id) ?? 0 }))
    .sort((a, b) => b.count - a.count || a.title.localeCompare(b.title));
});

/** 已发布文章总数（列表接口 total，不搬正文） */
export const getPublishedTotal = cache(async (): Promise<number> => {
  const data = await apiFetch<Paged<Post>>("/blogs/list", {
    method: "POST",
    body: { page: 1, page_size: 1, is_published: true },
  });
  return data.total ?? 0;
});

/** 已发布文章快照：只给详情页推算"上一篇 / 下一篇"，列表页不再使用 */
export const getPublishedPosts = cache(async (): Promise<PostView[]> => {
  const collected: Post[] = [];

  for (let page = 1; page <= MAX_SNAPSHOT_PAGES; page += 1) {
    const data = await apiFetch<Paged<Post>>("/blogs/list", {
      method: "POST",
      body: { page, page_size: SNAPSHOT_PAGE_SIZE, is_published: true },
    });
    collected.push(...data.list);
    if (page >= (data.pages ?? 1) || data.list.length === 0) break;
  }

  const byId = toTagMap(await getAllTags());
  return collected
    .sort((a, b) => sortKey(b).localeCompare(sortKey(a)))
    .map((post) => toPostView(post, byId));
});

function describeError(error: unknown): string {
  return error instanceof ApiError ? error.detail : "读取数据时发生未知错误";
}

/* ---------------- 首页 ---------------- */

export type HomeState =
  | {
      status: "ok";
      recent: PostView[];
      tags: TagView[];
      total: number;
      latest: PostView | null;
    }
  | { status: "offline"; detail: string };

export async function loadHomeState(): Promise<HomeState> {
  try {
    const [result, tags] = await Promise.all([
      fetchPostPage("", null, 1, HOME_PAGE_SIZE),
      getTagsWithCounts(),
    ]);

    return {
      status: "ok",
      recent: result.items,
      tags,
      total: result.total,
      latest: result.items[0] ?? null,
    };
  } catch (error) {
    return { status: "offline", detail: describeError(error) };
  }
}

/* ---------------- 文章库（筛选 + 分页） ---------------- */

export type BlogQuery = {
  q?: string;
  tag?: number | null;
  page?: number;
};

export type PostsState =
  | {
      status: "ok";
      items: PostView[];
      tags: TagView[];
      total: number;
      /** 全站已发布总数（与筛选无关，用于「全部」计数） */
      publishedTotal: number;
      page: number;
      pages: number;
      pageSize: number;
      activeTag: TagView | undefined;
    }
  | { status: "offline"; detail: string };

export async function loadPostsState(query: BlogQuery): Promise<PostsState> {
  const keyword = query.q?.trim() ?? "";
  const tagId = query.tag ?? null;
  const requested = Math.max(1, Math.trunc(query.page ?? 1));

  try {
    const [result, tags, publishedTotal] = await Promise.all([
      fetchPostPage(keyword, tagId, requested, LIST_PAGE_SIZE),
      getTagsWithCounts(),
      getPublishedTotal(),
    ]);

    // 页码超出范围时由页面层重定向到最后一页（这里只负责给出正确的目标页码）
    const pages = result.pages;
    const page = Math.min(requested, Math.max(1, pages));

    return {
      status: "ok",
      items: result.items,
      tags,
      total: result.total,
      publishedTotal,
      page,
      pages,
      pageSize: LIST_PAGE_SIZE,
      activeTag: tagId === null ? undefined : tags.find((t) => t.id === tagId),
    };
  } catch (error) {
    return { status: "offline", detail: describeError(error) };
  }
}

/* ---------------- 标签页 ---------------- */

export type TagsState =
  | { status: "ok"; tags: TagView[]; total: number }
  | { status: "offline"; detail: string };

export async function loadTagsState(): Promise<TagsState> {
  try {
    const [tags, total] = await Promise.all([
      getTagsWithCounts(),
      getPublishedTotal(),
    ]);
    return { status: "ok", tags, total };
  } catch (error) {
    return { status: "offline", detail: describeError(error) };
  }
}

/* ---------------- 详情 ---------------- */

export const getPostDetail = cache(
  async (id: string): Promise<PostDetail | null> => {
    let post: Post;
    try {
      post = await apiFetch<Post>(`/blogs/${id}`);
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) return null;
      throw error;
    }

    let tags: Tag[] = [];
    try {
      tags = await getAllTags();
    } catch {
      tags = [];
    }

    const article = prepareArticle(post.content ?? "");
    const byId = toTagMap(tags);
    const base = toPostView(post, byId);

    return { ...base, html: article.html, toc: article.toc };
  },
);
