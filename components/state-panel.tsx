import Link from "next/link";
import type { ReactNode } from "react";

import { IconAlert, IconArrowRight, IconSearch } from "@/components/icons";

type StatePanelProps = {
  code: string;
  title: string;
  description: ReactNode;
  icon?: ReactNode;
  children?: ReactNode;
};

/** 空态 / 异常态：不用框、不用底纹，只留一段安静的居中文字 */
export function StatePanel({
  code,
  title,
  description,
  icon,
  children,
}: StatePanelProps) {
  return (
    <div className="mx-auto flex max-w-[46ch] flex-col items-center px-2 py-24 text-center sm:py-28">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-panel-2 text-faint">
        {icon ?? <IconAlert className="h-5 w-5" />}
      </div>
      <p className="label-mono mt-6">{code}</p>
      <h2 className="mt-3 text-[19px] font-medium tracking-[-0.01em] text-ink sm:text-[20px]">
        {title}
      </h2>
      <p className="mt-2.5 text-[13.5px] leading-[1.85] text-faint">
        {description}
      </p>
      {children ? <div className="mt-7">{children}</div> : null}
    </div>
  );
}

export function OfflinePanel({
  detail,
  retryHref,
}: {
  detail?: string;
  retryHref?: string;
}) {
  return (
    <StatePanel
      code="Backend offline"
      title="与后端失联"
      description={
        <>
          前端连不上 FastAPI 服务。
          {detail ? (
            <span className="mt-2 block font-mono text-[11.5px] text-dim">
              {detail}
            </span>
          ) : null}
        </>
      }
    >
      {retryHref ? (
        <Link href={retryHref} className="btn">
          重新连接
          <IconArrowRight className="h-3.5 w-3.5" />
        </Link>
      ) : null}
    </StatePanel>
  );
}

export function EmptyPanel({
  keyword,
  tagName,
}: {
  keyword?: string;
  tagName?: string;
}) {
  const condition = keyword
    ? `关键词「${keyword}」`
    : tagName
      ? `标签「${tagName}」`
      : "当前条件";

  return (
    <StatePanel
      code="No match"
      title="没有命中任何记录"
      description={
        <>
          {condition}下暂无已发布文章。
          <br />
          换一个关键词，或者回到全部文章看看。
        </>
      }
      icon={<IconSearch className="h-5 w-5" />}
    >
      <Link href="/posts" className="btn">
        查看全部文章
        <IconArrowRight className="h-3.5 w-3.5" />
      </Link>
    </StatePanel>
  );
}
