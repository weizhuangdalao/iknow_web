"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function SiteError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // 生产环境不会把堆栈暴露给用户，这里只留在浏览器控制台便于排查
    console.error("[iknow] render error:", error);
  }, [error]);

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-[46ch] flex-col justify-center px-5 py-20 text-center sm:px-8">
      <p className="label-mono text-glow">Render failed</p>
      <h1 className="mt-4 text-[22px] font-medium tracking-[-0.02em] text-ink sm:text-[26px]">
        这一页在渲染时中断了
      </h1>
      <p className="mt-3 text-[13.5px] leading-[1.85] text-faint">
        多数情况是后端接口暂时不可达，或返回了预期之外的字段。
        可以先重试；如果持续失败，请检查 FastAPI 服务与{" "}
        <span className="font-mono text-dim">API_BASE_URL</span> 配置。
      </p>

      {error.digest ? (
        <p className="mx-auto mt-5 rounded-lg bg-panel-2 px-3 py-2 font-mono text-[11px] tracking-[0.06em] text-faint">
          DIGEST {error.digest}
        </p>
      ) : null}

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <button type="button" onClick={reset} className="btn btn-primary px-5">
          重试渲染
        </button>
        <Link href="/" className="btn px-5">
          返回首页
        </Link>
      </div>
    </div>
  );
}
