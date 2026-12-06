import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { IconSearch } from "@/components/icons";
import { Pagination } from "@/components/pagination";
import { PostCard } from "@/components/post-card";
import { TagPill } from "@/components/tag-pill";
import { EmptyPanel, OfflinePanel } from "@/components/state-panel";
import { loadPostsState, type PostsState } from "@/lib/data";
import { padIndex } from "@/lib/format";

/* 列表与筛选实时查后端，读取发生在渲染期，允许阻塞到数据就绪（骨架屏见 loading.tsx）。 */
export const instant = false;

export const metadata: Metadata = {
  title: "全部文章",
  description: "全部已发布文章，按发布时间倒序排列。",
};

type SearchParams = {
  q?: string;
  tag?: string;
  page?: string;
};

type LoadedPosts = Extract<PostsState, { status: "ok" }>;

/** 统一的列表地址构造：保留关键词与标签，页码 1 时不写进 URL */
function postsHref({
  keyword,
  tagId,
  page,
}: {
  keyword: string;
  tagId: number | null;
  page?: number;
}) {
  const params = new URLSearchParams();
  if (keyword) params.set("q", keyword);
  if (tagId) params.set("tag", String(tagId));
  if (page && page > 1) params.set("page", String(page));
  const search = params.toString();
  return search ? `/posts?${search}` : "/posts";
}

export default async function PostsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const keyword = typeof params.q === "string" ? params.q.trim() : "";
  const rawTag = Number(params.tag);
  const tagId = Number.isInteger(rawTag) && rawTag > 0 ? rawTag : null;
  const requestedPage = Number(params.page);
  const page =
    Number.isInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;

  const state = await loadPostsState({ q: keyword, tag: tagId, page });

  // 页码越界（比如筛选后总数变少）直接落到最后一页，避免停在空白页
  if (state.status === "ok" && state.total > 0 && state.page !== page) {
    redirect(postsHref({ keyword, tagId, page: state.page }));
  }

  return (
    <div className="mx-auto max-w-[1120px] px-5 pb-20 sm:px-8 sm:pb-24">
      <header className="pt-12 sm:pt-16">
        <h1 className="text-[clamp(1.5rem,3vw,1.9rem)] font-medium tracking-[-0.03em] text-ink">
          全部文章
        </h1>
      </header>

      {state.status === "offline" ? (
        <OfflinePanel detail={state.detail} retryHref="/posts" />
      ) : (
        <PostsContent state={state} keyword={keyword} tagId={tagId} />
      )}
    </div>
  );
}

function PostsContent({
  state,
  keyword,
  tagId,
}: {
  state: LoadedPosts;
  keyword: string;
  tagId: number | null;
}) {
  const { items, tags, total, publishedTotal, page, pages, activeTag } = state;

  const withQuery = (nextTag: number | null) =>
    postsHref({ keyword, tagId: nextTag });

  return (
    <>
      {/* 检索区：一个无边框输入框 + 一排纯文字标签 */}
      <div className="mt-7 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
        <form
          action="/posts"
          method="get"
          role="search"
          className="flex w-full items-center gap-2 lg:max-w-[320px]"
        >
          {tagId ? <input type="hidden" name="tag" value={tagId} /> : null}
          <div className="relative flex-1">
            <label htmlFor="q" className="sr-only">
              搜索文章
            </label>
            <IconSearch className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-faint" />
            <input
              id="q"
              name="q"
              type="search"
              defaultValue={keyword}
              placeholder="搜索标题"
              enterKeyHint="search"
              className="h-11 w-full rounded-[10px] bg-[var(--field-bg)] pl-10 pr-3 text-[13.5px] text-ink transition-colors placeholder:text-faint focus:bg-[var(--field-bg-focus)]"
            />
          </div>
          <button
            type="submit"
            className="hidden h-11 shrink-0 rounded-[10px] px-3 text-[12.5px] text-dim transition-colors hover:bg-panel-2 hover:text-ink sm:inline-flex sm:items-center"
          >
            搜索
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-0.5">
          <Link
            href={withQuery(null)}
            aria-current={tagId === null ? "true" : undefined}
            className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-2.5 text-[12.5px] transition-colors ${
              tagId === null
                ? "font-medium text-glow"
                : "text-dim hover:bg-panel-2 hover:text-ink"
            }`}
          >
            全部
            <span className="font-mono text-[10.5px] text-faint">
              {publishedTotal}
            </span>
          </Link>
          {tags.map((tag) => (
            <TagPill
              key={tag.id}
              tag={tag}
              count={tag.count}
              active={tag.id === tagId}
              href={withQuery(tag.id)}
            />
          ))}
        </div>
      </div>

      {/* 结果计数：只有一行，条件与复位放在同一侧 */}
      <div className="mt-7 flex flex-wrap items-baseline justify-between gap-2 font-mono text-[11.5px] tracking-[0.02em] text-faint">
        <p>
          {padIndex(total, 2)} 篇
          {activeTag ? (
            <span className="text-ghost"> / #{activeTag.title}</span>
          ) : null}
          {keyword ? <span className="text-ghost"> / 「{keyword}」</span> : null}
        </p>
        <div className="flex items-center gap-4">
          {items.length > 0 ? (
            <span className="hint-hover text-faint" aria-hidden="true">
              悬停查看摘要
            </span>
          ) : null}
          {activeTag || keyword || tagId !== null ? (
            <Link
              href="/posts"
              className="text-dim underline-offset-4 transition-colors hover:text-ink hover:underline"
            >
              清除筛选
            </Link>
          ) : null}
        </div>
      </div>

      {items.length > 0 ? (
        <>
          <ul className="post-shelf mt-5 grid list-none grid-cols-1 gap-x-5 gap-y-4 sm:grid-cols-2 sm:gap-y-14 lg:grid-cols-3 lg:gap-y-16 xl:grid-cols-4 xl:gap-y-[72px]">
            {items.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </ul>

          <Pagination
            page={page}
            pages={Math.max(1, pages)}
            query={{ q: keyword, tag: tagId ?? undefined }}
          />
        </>
      ) : (
        <EmptyPanel keyword={keyword || undefined} tagName={activeTag?.title} />
      )}
    </>
  );
}
