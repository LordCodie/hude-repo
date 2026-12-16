export default function AdminTutorApplicationsLoading() {
  return (
    <main className="min-h-[100svh] bg-zinc-50 px-4 py-8 sm:px-6">
      <section
        aria-live="polite"
        aria-busy="true"
        className="mx-auto mt-12 max-w-5xl rounded-2xl border border-zinc-200 bg-white p-8 text-center shadow-sm"
      >
        <div className="mx-auto size-8 animate-spin rounded-full border-2 border-indigo-200 border-t-indigo-600" />
        <h1 className="mt-4 text-lg font-semibold text-zinc-950">
          Loading applications
        </h1>
        <p className="mt-2 text-sm text-zinc-600">
          Retrieving applications that are waiting for review.
        </p>
      </section>
    </main>
  );
}
