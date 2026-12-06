import Link from "next/link";

import { IconArrowRight } from "@/components/icons";
import { EmptyPanel, OfflinePanel } from "@/components/state-panel";
import { loadHomeState } from "@/lib/data";
import { formatDotDate, padIndex } from "@/lib/format";
import type { PostView } from "@/lib/types";

/* 首页正文依赖后端快照，读取发生在渲染期，允许阻塞到数据就绪（骨架屏见 loading.tsx）。 */
export const instant = false;

/** 首页的一行索引：鼠标扫过时整行轻轻染上一层灰，不画分隔线 */
function IndexRow({ post }: { post: PostView }) {
  return (
    <li>
      <Link
        href={`/posts/${post.id}`}
        className="group -mx-3 flex items-baseline gap-4 rounded-xl px-3 py-4 transition-colors hover:bg-panel-2 sm:gap-6"
      >
        <time
          dateTime={post.date || undefined}
          className="hidden w-[72px] shrink-0 font-mono text-[11px] tracking-[0.02em] text-faint sm:block"
        >
          {formatDotDate(post.date)}
        </time>

        <span className="min-w-0 flex-1">
          <span className="block text-[16px] font-medium leading-snug tracking-[-0.01em] text-ink transition-colors group-hover:text-glow sm:text-[17px]">
            {post.title}
          </span>
          <span className="mt-1 block truncate text-[13px] leading-relaxed text-faint">
            {post.excerpt}
          </span>
        </span>

        <span className="hidden shrink-0 font-mono text-[10.5px] text-faint sm:block">
          {post.readingMinutes} min
        </span>
      </Link>
    </li>
  );
}

export default async function HomePage() {
  const state = await loadHomeState();

  if (state.status === "offline") {
    return (
      <div className="mx-auto max-w-[1120px] px-5 pb-20 sm:px-8 sm:pb-28">
        <OfflinePanel detail={state.detail} retryHref="/" />
      </div>
    );
  }

  const { recent, tags, total, latest } = state;

  return (
    <div className="mx-auto max-w-[1120px] px-5 pb-20 sm:px-8 sm:pb-28">
      <section className="animate-rise pb-12 pt-14 sm:pb-16 sm:pt-24">
        <h1 className="text-[clamp(1.75rem,3.6vw,2.5rem)] font-medium leading-[1.15] tracking-[-0.035em] text-ink">
          代码笔记
        </h1>
        <p className="mt-3.5 max-w-[42ch] text-[14.5px] leading-[1.8] text-dim sm:text-[15px]">
          拆过的框架、踩过的坑，以及那些值得反复回看的结论。
        </p>
        <p className="mt-6 flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[11.5px] tracking-[0.02em] text-faint">
          <span>{padIndex(total, 2)} 篇</span>
          <span aria-hidden="true" className="text-ghost">
            /
          </span>
          <span>{padIndex(tags.length, 2)} 个标签</span>
          {latest ? (
            <>
              <span aria-hidden="true" className="text-ghost">
                /
              </span>
              <span>更新 {formatDotDate(latest.date)}</span>
            </>
          ) : null}
        </p>
      </section>

      {total === 0 ? (
        <EmptyPanel />
      ) : (
        <>
          <section className="animate-fade">
            <div className="flex items-baseline justify-between gap-4">
              <h2 className="label-mono">最近更新</h2>
              <Link
                href="/posts"
                className="group inline-flex items-center gap-1 text-[12.5px] text-dim transition-colors hover:text-glow"
              >
                全部文章
                <IconArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>

            <ul className="mt-2 list-none">
              {recent.map((post) => (
                <IndexRow key={post.id} post={post} />
              ))}
            </ul>
          </section>

          {tags.length > 0 ? (
            <section className="mt-14 sm:mt-20">
              <div className="flex items-baseline justify-between gap-4">
                <h2 className="label-mono">按标签</h2>
                <Link
                  href="/tags"
                  className="group inline-flex items-center gap-1 text-[12.5px] text-dim transition-colors hover:text-glow"
                >
                  全部标签
                  <IconArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </Link>
              </div>

              <ul className="mt-3 flex flex-wrap gap-1">
                {tags.map((tag) => (
                  <li key={tag.id}>
                    <Link
                      href={`/posts?tag=${tag.id}`}
                      className="group inline-flex min-h-[36px] items-baseline gap-1.5 rounded-lg px-2.5 py-1.5 text-[13.5px] text-dim transition-colors hover:bg-panel-2 hover:text-glow"
                    >
                      <span aria-hidden="true" className="text-faint">
                        #
                      </span>
                      {tag.title}
                      <span className="font-mono text-[10.5px] text-faint">
                        {tag.count}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </>
      )}
    </div>
  );
}
