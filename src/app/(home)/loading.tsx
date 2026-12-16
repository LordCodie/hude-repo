export default function HomeLoading() {
  return (
    <main className="min-h-[100svh] bg-zinc-50 px-4 py-6 sm:px-6 sm:py-10">
      <div className="mx-auto flex min-h-[calc(100svh-3rem)] max-w-lg items-center justify-center sm:min-h-[calc(100svh-5rem)]">
        <section
          className="w-full rounded-2xl border border-zinc-200 bg-white p-8 text-center shadow-sm"
          aria-live="polite"
          aria-busy="true"
        >
          <div className="mx-auto flex size-12 items-center justify-center rounded-xl bg-indigo-600 text-xl font-bold text-white">
            H
          </div>
          <h1 className="mt-5 text-xl font-semibold text-zinc-950">
            Preparing your HuDe experience
          </h1>
          <p className="mt-2 text-sm leading-6 text-zinc-600">
            Checking your session and profile…
          </p>
          <div className="mx-auto mt-6 size-6 animate-spin rounded-full border-2 border-indigo-200 border-t-indigo-600" />
        </section>
      </div>
    </main>
  );
}
