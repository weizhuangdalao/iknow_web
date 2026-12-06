import type { Metadata } from "next";
import Link from "next/link";

import { IconArrowRight, IconTag } from "@/components/icons";
import { OfflinePanel, StatePanel } from "@/components/state-panel";
import { loadTagsState } from "@/lib/data";
import { padIndex } from "@/lib/format";

/* 标签与计数实时查后端，读取发生在渲染期，允许阻塞到数据就绪（骨架屏见 loading.tsx）。 */
export const instant = false;

export const metadata: Metadata = {
  title: "标签",
  description: "按技术栈与主题组织的标签索引。",
};

export default async function TagsPage() {
  const state = await loadTagsState();

  return (
    <div className="mx-auto max-w-[1120px] px-5 pb-20 sm:px-8 sm:pb-24">
      <header className="pt-12 sm:pt-16">
        <h1 className="text-[clamp(1.5rem,3vw,1.9rem)] font-medium tracking-[-0.03em] text-ink">
          标签
        </h1>
        {state.status === "ok" ? (
          <p className="mt-3 font-mono text-[11.5px] tracking-[0.02em] text-faint">
            {padIndex(state.tags.length, 2)} 个标签 ·{" "}
            {padIndex(state.total, 2)} 篇文章
          </p>
        ) : null}
      </header>

      {state.status === "offline" ? (
        <OfflinePanel detail={state.detail} retryHref="/tags" />
      ) : state.tags.length === 0 ? (
        <StatePanel
          code="No tags"
          title="还没有标签"
          description="后端 tags 表为空。创建标签并关联到已发布文章后，这里会自动出现。"
          icon={<IconTag className="h-5 w-5" />}
        >
          <Link href="/posts" className="btn">
            去看文章
            <IconArrowRight className="h-3.5 w-3.5" />
          </Link>
        </StatePanel>
      ) : (
        <ul className="mt-6 grid list-none gap-x-12 sm:grid-cols-2">
          {state.tags.map((tag) => (
            <li key={tag.id}>
              <Link
                href={`/posts?tag=${tag.id}`}
                className="group -mx-3 flex items-baseline gap-4 rounded-xl px-3 py-4 transition-colors hover:bg-panel-2"
              >
                <span className="min-w-0 flex-1">
                  <span className="block text-[15.5px] font-medium tracking-[-0.01em] text-ink transition-colors group-hover:text-glow">
                    <span aria-hidden="true" className="mr-1 text-faint">
                      #
                    </span>
                    {tag.title}
                  </span>
                  <span className="mt-1 block truncate text-[12.5px] leading-relaxed text-faint">
                    {tag.sub_title}
                  </span>
                  {tag.description?.trim() ? (
                    <span className="mt-1.5 block line-clamp-2 text-[13px] leading-[1.72] text-dim">
                      {tag.description}
                    </span>
                  ) : null}
                </span>

                <span className="shrink-0 font-mono text-[11px] tabular-nums text-faint">
                  {padIndex(tag.count, 2)}
                </span>
                <IconArrowRight className="mt-[3px] h-3.5 w-3.5 shrink-0 self-start text-ghost transition-all group-hover:translate-x-0.5 group-hover:text-glow" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
