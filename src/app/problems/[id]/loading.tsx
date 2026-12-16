export default function ProblemLoading() {
  return (
    <main className="min-h-[100svh] bg-zinc-50 px-4 py-8 sm:px-6 sm:py-10 lg:px-8 lg:py-12">
      <div className="mx-auto max-w-7xl" aria-busy="true" aria-live="polite">
        <div className="h-40 animate-pulse rounded-2xl border border-zinc-200 bg-white" />
        <div className="mt-8 grid gap-8 xl:grid-cols-[minmax(0,1fr)_24rem]">
          <div className="h-96 animate-pulse rounded-2xl border border-zinc-200 bg-white" />
          <div className="h-64 animate-pulse rounded-2xl border border-zinc-200 bg-white" />
        </div>
        <div className="mt-8 h-96 animate-pulse rounded-2xl border border-zinc-200 bg-white" />
      </div>
    </main>
  );
}
