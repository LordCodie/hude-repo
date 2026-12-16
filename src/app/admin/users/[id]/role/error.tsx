"use client";

export default function UserRoleError({
  reset,
}: {
  reset: () => void;
}) {
  return (
    <main className="min-h-[100svh] bg-zinc-50 px-4 py-8 sm:px-6 sm:py-10">
      <div className="mx-auto flex min-h-[calc(100svh-4rem)] max-w-lg items-center justify-center">
        <section
          role="alert"
          className="w-full rounded-2xl border border-red-200 bg-white p-6 text-center shadow-sm sm:p-8"
        >
          <h1 className="text-2xl font-semibold text-zinc-950">
            Role management unavailable
          </h1>
          <p className="mt-3 text-sm leading-6 text-zinc-600">
            We could not load this user’s role. Please try again.
          </p>
          <button
            type="button"
            onClick={reset}
            className="mt-6 min-h-11 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-200"
          >
            Try again
          </button>
        </section>
      </div>
    </main>
  );
}
