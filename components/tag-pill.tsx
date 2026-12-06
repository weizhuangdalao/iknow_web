import Link from "next/link";

import type { Tag, TagView } from "@/lib/types";

type TagPillProps = {
  tag: Tag | TagView;
  active?: boolean;
  count?: number;
  className?: string;
  /** 需要带上搜索词等上下文时覆盖默认地址 */
  href?: string;
};

/** 标签筛选项：纯文字，当前项靠颜色与字重区分，不用胶囊边框 */
export function TagPill({
  tag,
  active = false,
  count,
  className,
  href,
}: TagPillProps) {
  return (
    <Link
      href={href ?? `/posts?tag=${tag.id}`}
      aria-current={active ? "true" : undefined}
      className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-2.5 text-[12.5px] transition-colors ${
        active
          ? "font-medium text-glow"
          : "text-dim hover:bg-panel-2 hover:text-ink"
      } ${className ?? ""}`}
    >
      <span aria-hidden="true" className="text-faint">
        #
      </span>
      {tag.title}
      {typeof count === "number" ? (
        <span className="font-mono text-[10.5px] text-faint">{count}</span>
      ) : null}
    </Link>
  );
}
