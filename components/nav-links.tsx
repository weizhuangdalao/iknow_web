"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ITEMS = [
  { href: "/posts", label: "文章" },
  { href: "/tags", label: "标签" },
] as const;

/** 极简导航：当前页只用字重与颜色区分，不加下划线、圆点或边框 */
export function NavLinks() {
  const pathname = usePathname() ?? "/";

  return (
    <ul className="flex items-center gap-0.5 sm:gap-1">
      {ITEMS.map((item) => {
        const active = pathname.startsWith(item.href);
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`inline-flex h-11 items-center rounded-lg px-3 text-[13.5px] transition-colors ${
                active
                  ? "font-medium text-ink"
                  : "text-dim hover:bg-panel-2 hover:text-ink"
              }`}
            >
              {item.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
