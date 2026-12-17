function Block({ className }: { className: string }) {
  return <div className={`animate-pulse rounded-2xl border border-zinc-800 bg-[#18181b] ${className}`} />;
}

export function CalculatorSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading calculator" className="flex flex-1 flex-col">
      <div className="h-[61px] border-b border-zinc-800/80" />
      <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <div className="mb-8 h-16 max-w-xl animate-pulse rounded-lg bg-zinc-900" />
        <div className="grid gap-6 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)] xl:gap-8">
          <Block className="h-[620px]" />
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-3">
              <Block className="h-[136px]" />
              <Block className="h-[136px]" />
              <Block className="h-[136px]" />
            </div>
            <Block className="h-[380px]" />
          </div>
        </div>
      </div>
    </div>
  );
}
