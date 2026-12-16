import Link from "next/link";

export default function SubmissionNotFound() {
  return (
    <main className="min-h-[100svh] bg-zinc-50 px-4 py-8 sm:px-6 sm:py-10">
      <div className="mx-auto flex min-h-[calc(100svh-4rem)] max-w-lg items-center justify-center">
        <section className="w-full rounded-2xl border border-zinc-200 bg-white p-8 text-center shadow-sm">
          <h1 className="text-2xl font-semibold text-zinc-950">
            Submission not found
          </h1>
          <p className="mt-3 text-sm leading-6 text-zinc-600">
            The submission does not exist or is no longer available.
          </p>
          <Link
            href="/submissions"
            className="mt-6 inline-flex rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-200"
          >
            Back to submissions
          </Link>
        </section>
      </div>
    </main>
  );
}
