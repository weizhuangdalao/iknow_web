import { SiteHeader } from "@/components/site-header";
import { NotFoundView } from "@/components/not-found-view";

/** 全局 404：命中不到任何路由段时使用，需要自己带上一根顶栏 */
export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader />
      <main className="flex flex-1 flex-col">
        <NotFoundView />
      </main>
    </div>
  );
}
