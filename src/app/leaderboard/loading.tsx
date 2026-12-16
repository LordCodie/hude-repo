export default function LeaderboardLoading() {
  return (
    <main className="min-h-[100svh] bg-zinc-50 px-4 py-8 sm:px-6 sm:py-10 lg:px-8 lg:py-12">
      <div className="mx-auto max-w-7xl" aria-busy="true" aria-live="polite">
        <div className="h-4 w-32 animate-pulse rounded bg-indigo-100" />
        <div className="mt-3 h-10 w-64 animate-pulse rounded bg-zinc-200" />
        <div className="mt-3 h-6 w-full max-w-xl animate-pulse rounded bg-zinc-200" />
        <div className="my-8 h-28 animate-pulse rounded-2xl border border-zinc-200 bg-white" />
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <div className="h-96 animate-pulse rounded-2xl border border-zinc-200 bg-white" />
          <div className="h-80 animate-pulse rounded-2xl border border-zinc-200 bg-white" />
        </div>
      </div>
    </main>
  );
}
