import Link from "next/link";

import { IconArrowLeft, IconArrowRight } from "@/components/icons";

type PaginationProps = {
  page: number;
  pages: number;
  /** 需要一并保留的查询参数，例如关键词与标签 */
  query?: Record<string, string | number | undefined>;
  basePath?: string;
};

function buildHref(
  basePath: string,
  query: Record<string, string | number | undefined>,
  page: number,
) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === "" || key === "page") continue;
    params.set(key, String(value));
  }
  if (page > 1) params.set("page", String(page));
  const search = params.toString();
  return search ? `${basePath}?${search}` : basePath;
}

const base =
  "inline-flex h-10 items-center justify-center gap-1.5 rounded-lg px-3 text-[12.5px] transition-colors";

/** 分页：只有当前页是实心块，其余用留白与悬停底色区分 */
export function Pagination({
  page,
  pages,
  query = {},
  basePath = "/posts",
}: PaginationProps) {
  if (pages <= 1) return null;

  const windowSize = 5;
  const start = Math.max(1, Math.min(page - 2, pages - windowSize + 1));
  const numbers = Array.from(
    { length: Math.min(windowSize, pages) },
    (_, index) => start + index,
  );

  return (
    <nav
      aria-label="分页"
      className="mt-14 flex items-center justify-between gap-4"
    >
      {page > 1 ? (
        <Link
          href={buildHref(basePath, query, page - 1)}
          className={`${base} text-dim hover:bg-panel-2 hover:text-ink`}
        >
          <IconArrowLeft className="h-3.5 w-3.5" />
          上一页
        </Link>
      ) : (
        <span className={`${base} text-ghost`} aria-hidden="true">
          <IconArrowLeft className="h-3.5 w-3.5" />
          上一页
        </span>
      )}

      {/* 窄屏只留"上一页 / 当前页 / 下一页"，五个页码从 sm 起才展开 */}
      <span className="font-mono text-[11.5px] tabular-nums text-faint sm:hidden">
        {String(page).padStart(2, "0")} / {String(pages).padStart(2, "0")}
      </span>

      <ul className="hidden items-center gap-1 sm:flex">
        {numbers.map((number) => (
          <li key={number}>
            <Link
              href={buildHref(basePath, query, number)}
              aria-current={number === page ? "page" : undefined}
              className={`inline-flex h-10 w-10 items-center justify-center rounded-lg font-mono text-[12px] transition-colors ${
                number === page
                  ? "bg-ink font-medium text-void"
                  : "text-faint hover:bg-panel-2 hover:text-ink"
              }`}
            >
              {String(number).padStart(2, "0")}
            </Link>
          </li>
        ))}
      </ul>

      {page < pages ? (
        <Link
          href={buildHref(basePath, query, page + 1)}
          className={`${base} text-dim hover:bg-panel-2 hover:text-ink`}
        >
          下一页
          <IconArrowRight className="h-3.5 w-3.5" />
        </Link>
      ) : (
        <span className={`${base} text-ghost`} aria-hidden="true">
          下一页
          <IconArrowRight className="h-3.5 w-3.5" />
        </span>
      )}
    </nav>
  );
}
