import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ArticleToc } from "@/components/article-toc";
import { ContentEnhancer } from "@/components/content-enhancer";
import { IconArrowLeft, IconArrowRight } from "@/components/icons";
import { ReadingProgress } from "@/components/reading-progress";
import { OfflinePanel } from "@/components/state-panel";
import { ApiError } from "@/lib/api";
import { getPostDetail, getPublishedPosts } from "@/lib/data";
import { formatDotDate } from "@/lib/format";
import type { PostDetail, PostView } from "@/lib/types";

/* 正文依赖后端详情接口，读取发生在渲染期，允许阻塞到数据就绪（骨架屏见 loading.tsx）。 */
export const instant = false;

type PageProps = { params: Promise<{ id: string }> };

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { id } = await params;
  try {
    const post = await getPostDetail(id);
    if (!post) return { title: "文章不存在" };
    return {
      title: post.title,
      description: post.summary,
      openGraph: {
        type: "article",
        title: post.title,
        description: post.summary,
        publishedTime: post.date,
        modifiedTime: post.updatedAt,
      },
    };
  } catch {
    return { title: "文章" };
  }
}

export default async function PostDetailPage({ params }: PageProps) {
  const { id } = await params;

  let detail: PostDetail | null = null;
  let index: PostView[] = [];
  let failure: string | null = null;

  try {
    [detail, index] = await Promise.all([
      getPostDetail(id),
      getPublishedPosts().catch(() => [] as PostView[]),
    ]);
  } catch (error) {
    failure =
      error instanceof ApiError ? error.detail : "读取文章时发生未知错误";
  }

  if (failure) {
    return (
      <div className="mx-auto max-w-[1120px] px-5 sm:px-8">
        <OfflinePanel detail={failure} retryHref={`/posts/${id}`} />
      </div>
    );
  }

  if (!detail) notFound();

  const position = index.findIndex((item) => item.id === id);
  const newer = position > 0 ? index[position - 1] : null;
  const older =
    position >= 0 && position < index.length - 1 ? index[position + 1] : null;

  return (
    <div className="mx-auto max-w-[1240px] px-5 pb-20 sm:px-8 sm:pb-28">
      <ReadingProgress />

      <div className="pt-8 sm:pt-12 xl:grid xl:grid-cols-[minmax(0,1fr)_minmax(0,44rem)_minmax(0,1fr)] xl:gap-8">
        <div className="hidden xl:block" aria-hidden="true" />

        <article className="mx-auto w-full max-w-[44rem] xl:mx-0">
          <header className="pb-10 sm:pb-12">
            <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] tracking-[0.02em] text-faint">
              <Link
                href="/posts"
                className="group inline-flex min-h-[28px] items-center gap-1.5 transition-colors hover:text-ink"
              >
                <IconArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5" />
                全部文章
              </Link>
              <span aria-hidden="true" className="text-ghost">
                /
              </span>
              <time dateTime={detail.date || undefined}>
                {formatDotDate(detail.date)}
              </time>
            </div>

            <h1 className="mt-6 text-[clamp(1.8rem,3.8vw,2.65rem)] font-medium leading-[1.16] tracking-[-0.035em] text-ink">
              {detail.title}
            </h1>

            {detail.summary ? (
              <p className="mt-4 max-w-[54ch] text-[15px] leading-[1.85] text-dim sm:text-[15.5px]">
                {detail.summary}
              </p>
            ) : null}

            <div className="mt-7 flex flex-wrap items-center gap-x-2 gap-y-1.5 font-mono text-[11px] tracking-[0.02em] text-faint">
              <span>{detail.readingMinutes} min read</span>
              <span aria-hidden="true" className="text-ghost">
                /
              </span>
              <span>{detail.charCount} 字</span>
              {detail.tags.length > 0 ? (
                <>
                  <span aria-hidden="true" className="text-ghost">
                    /
                  </span>
                  {detail.tags.map((tag) => (
                    <Link
                      key={tag.id}
                      href={`/posts?tag=${tag.id}`}
                      className="rounded transition-colors hover:text-glow"
                    >
                      #{tag.title}
                    </Link>
                  ))}
                </>
              ) : null}
            </div>
          </header>

          <div
            id="article-body"
            className="article-body"
            dangerouslySetInnerHTML={{ __html: detail.html }}
          />
          <ContentEnhancer targetId="article-body" />

          <p className="mt-16 label-mono">End of entry</p>

          <nav
            aria-label="相邻文章"
            className="mt-6 grid gap-3 border-t border-line pt-6 sm:grid-cols-2"
          >
            <NeighborCard post={newer} direction="newer" />
            <NeighborCard post={older} direction="older" />
          </nav>

          <div className="mt-10">
            <Link
              href="/posts"
              className="inline-flex min-h-[44px] items-center gap-2 text-[13px] text-dim transition-colors hover:text-ink"
            >
              <IconArrowLeft className="h-3.5 w-3.5" />
              返回全部文章
            </Link>
          </div>
        </article>

        <aside className="hidden xl:block">
          <div className="sticky top-24">
            <ArticleToc items={detail.toc} />
          </div>
        </aside>
      </div>
    </div>
  );
}

function NeighborCard({
  post,
  direction,
}: {
  post: PostView | null;
  direction: "newer" | "older";
}) {
  const label = direction === "newer" ? "更新一篇" : "更早一篇";

  if (!post) {
    return (
      <div className="px-3 py-4">
        <p className="label-mono">{label}</p>
        <p className="mt-2 text-[13px] text-faint">已经到尽头了</p>
      </div>
    );
  }

  return (
    <Link
      href={`/posts/${post.id}`}
      className="group -mx-3 rounded-xl px-3 py-4 transition-colors hover:bg-panel-2"
    >
      <p className="label-mono flex items-center gap-1.5">
        {direction === "newer" ? (
          <IconArrowLeft className="h-3 w-3 transition-transform group-hover:-translate-x-0.5" />
        ) : null}
        {label}
        {direction === "older" ? (
          <IconArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
        ) : null}
      </p>
      <p className="mt-2 line-clamp-2 text-[14.5px] leading-snug text-ink transition-colors group-hover:text-glow">
        {post.title}
      </p>
      <p className="mt-1.5 font-mono text-[10.5px] text-faint">
        {formatDotDate(post.date)}
      </p>
    </Link>
  );
}
