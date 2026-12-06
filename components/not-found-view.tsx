import Link from "next/link";

/** 404 的页面主体：头部由外层布局提供，这里只管内容，避免重复出现一遍导航 */
export function NotFoundView() {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-[46ch] flex-col items-center justify-center px-5 py-20 text-center sm:px-8">
      <p className="font-mono text-[clamp(64px,12vw,104px)] leading-none tracking-[-0.06em] text-ghost">
        404
      </p>
      <h1 className="mt-6 text-[22px] font-medium tracking-[-0.02em] text-ink sm:text-[26px]">
        这条记录不在索引里
      </h1>
      <p className="mt-3 text-[13.5px] leading-[1.85] text-faint">
        链接可能已经失效，或者对应文章被撤回、尚未发布。你可以回到文章库重新检索。
      </p>
      <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
        <Link href="/posts" className="btn btn-primary px-6">
          回到全部文章
        </Link>
        <Link href="/" className="btn px-6">
          返回首页
        </Link>
      </div>
    </div>
  );
}
