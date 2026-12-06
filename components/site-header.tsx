import Link from "next/link";

import { OrbitMark } from "@/components/orbit-mark";
import { NavLinks } from "@/components/nav-links";
import { ThemeToggle } from "@/components/theme-toggle";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 bg-[var(--header-bg)] backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-[1120px] items-center gap-2 px-5 sm:gap-4 sm:px-8">
        <Link
          href="/"
          aria-label="IKNOW 首页"
          className="flex shrink-0 items-center gap-2.5"
        >
          <OrbitMark className="h-6 w-6 text-ink" />
          <span className="font-label text-[12.5px] font-semibold tracking-[0.3em] text-ink">
            IKNOW
          </span>
        </Link>

        <nav aria-label="主导航" className="ml-auto">
          <NavLinks />
        </nav>

        <ThemeToggle />
      </div>
    </header>
  );
}
