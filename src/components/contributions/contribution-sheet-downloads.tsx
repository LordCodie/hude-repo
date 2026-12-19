"use client";

import { useState, type FormEvent } from "react";

type ContributionSheetDownloadsProps = {
  currentMonth: string;
  latestMonth?: string;
};

export function ContributionSheetDownloads({
  currentMonth,
  latestMonth,
}: ContributionSheetDownloadsProps) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string>();

  async function generateSheet(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(undefined);

    const formData = new FormData(event.currentTarget);
    const month = String(formData.get("month") ?? "");
    setPending(true);
    try {
      const response = await fetch(
        `/api/contributions/sheet?month=${encodeURIComponent(month)}`,
      );
      if (!response.ok) {
        setError(await getErrorMessage(response));
        return;
      }

      const document = await response.blob();
      const objectUrl = URL.createObjectURL(document);
      const link = window.document.createElement("a");
      link.href = objectUrl;
      link.download = `HuDe_Monthly_Evidence_Sheet_${month}.docx`;
      window.document.body.append(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
    } catch (reason) {
      console.error("Monthly contribution sheet could not be downloaded", reason);
      setError("We could not generate the Word sheet. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <section
      aria-labelledby="sheet-download-heading"
      className="mt-6 rounded-2xl border border-indigo-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div>
        <h2
          id="sheet-download-heading"
          className="text-lg font-semibold text-zinc-950"
        >
          Monthly Word log sheet
        </h2>
        <p className="mt-1 text-sm leading-6 text-zinc-600">
          Download the latest month or generate a sheet for another month.
          Sheets are rebuilt from your saved tutoring logs; missing surname,
          ID number, supervisor, and signature details can be completed in Word.
        </p>
      </div>

      <div className="mt-4 flex flex-wrap items-end gap-4">
        {latestMonth ? (
          <a
            href={`/api/contributions/sheet?month=${encodeURIComponent(latestMonth)}`}
            className="inline-flex min-h-11 items-center justify-center rounded-lg border border-indigo-300 bg-indigo-50 px-4 py-2.5 text-sm font-semibold text-indigo-800 transition hover:bg-indigo-100 focus:outline-none focus:ring-4 focus:ring-indigo-100"
          >
            Download latest sheet ({latestMonth})
          </a>
        ) : (
          <p className="text-sm text-zinc-500">
            Your latest monthly sheet will be available after you save a
            tutoring log.
          </p>
        )}

        <form
          onSubmit={generateSheet}
          className="flex flex-wrap items-end gap-3"
        >
          <div>
            <label
              htmlFor="sheetMonth"
              className="block text-sm font-medium text-zinc-900"
            >
              Generate a new sheet
            </label>
            <input
              id="sheetMonth"
              name="month"
              type="month"
              defaultValue={currentMonth}
              required
              disabled={pending}
              className="mt-2 min-h-11 rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-950 outline-none focus:border-indigo-600 focus:ring-4 focus:ring-indigo-100 disabled:opacity-60"
            />
          </div>
          <button
            type="submit"
            disabled={pending}
            className="min-h-11 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-200 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {pending ? "Generating…" : "Generate and download"}
          </button>
        </form>
      </div>

      {error ? (
        <p
          role="alert"
          className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </p>
      ) : null}
    </section>
  );
}

async function getErrorMessage(response: Response) {
  try {
    const body: unknown = await response.json();
    if (
      typeof body === "object" &&
      body !== null &&
      "error" in body &&
      typeof body.error === "string"
    ) {
      return body.error;
    }
  } catch (reason) {
    console.error("Could not read sheet download error response", reason);
  }
  return `We could not generate the sheet (HTTP ${response.status}). Please try again.`;
}
