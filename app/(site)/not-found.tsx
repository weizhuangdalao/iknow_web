import { NotFoundView } from "@/components/not-found-view";

/** 站内 404（例如文章 id 不存在）：顶栏由 (site) 布局提供，这里只渲染内容 */
export default function SiteNotFound() {
  return <NotFoundView />;
}
