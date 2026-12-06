export default function SiteLoading() {
  return (
    <div className="mx-auto max-w-[1120px] px-5 pt-14 sm:px-8 sm:pt-24">
      <div className="animate-pulse">
        <div className="h-9 w-40 rounded-lg bg-panel-2" />
        <div className="mt-4 h-3 w-[min(320px,80%)] rounded bg-panel-2" />
        <div className="mt-3 h-3 w-[min(240px,60%)] rounded bg-panel-2" />

        <div className="mt-12 space-y-7">
          {Array.from({ length: 5 }).map((_, index) => (
            <div key={index} className="space-y-2.5">
              <div className="h-4 w-[min(420px,72%)] rounded bg-panel-2" />
              <div className="h-3 w-[min(560px,92%)] rounded bg-panel-2/70" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
