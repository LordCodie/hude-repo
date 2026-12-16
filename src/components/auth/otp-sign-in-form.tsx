"use client";

import { useActionState } from "react";

import {
  requestOtpAction,
  verifyOtpAction,
  type OtpRequestState,
  type OtpVerifyState,
} from "@/app/sign-in/actions";

const initialRequestState: OtpRequestState = { sent: false };
const initialVerifyState: OtpVerifyState = {};

export function OtpSignInForm() {
  const [requestState, requestAction, requestPending] = useActionState(
    requestOtpAction,
    initialRequestState,
  );
  const [verifyState, verifyAction, verifyPending] = useActionState(
    verifyOtpAction,
    initialVerifyState,
  );

  const step = requestState.sent ? "otp" : "email";

  if (step === "otp") {
    return (
      <form action={verifyAction} className="space-y-6">
        <div
          className="rounded-xl border border-indigo-100 bg-indigo-50 px-4 py-3"
          aria-label="OTP request status"
        >
          <p className="text-sm font-medium text-indigo-950">
            Code sent
          </p>
          <p className="mt-1 text-sm text-indigo-700">
            Enter the six-digit code sent to{" "}
            <span className="font-medium">
              {requestState.email ?? "your email"}
            </span>
            .
          </p>
        </div>

        <input type="hidden" name="email" value={requestState.email ?? ""} />
        <div>
          <label
            htmlFor="otp"
            className="block text-sm font-medium text-zinc-900"
          >
            Six-digit OTP
          </label>
          <input
            id="otp"
            name="otp"
            required
            inputMode="numeric"
            pattern="[0-9]{6}"
            maxLength={6}
            autoComplete="one-time-code"
            aria-describedby="otp-help"
            aria-invalid={verifyState.error ? true : undefined}
            className="mt-2 w-full rounded-lg border border-zinc-300 bg-white px-4 py-3 text-center text-xl font-semibold tracking-[0.35em] text-zinc-950 outline-none transition focus:border-indigo-600 focus:ring-4 focus:ring-indigo-100"
          />
          <p id="otp-help" className="mt-2 text-sm text-zinc-500">
            Check your inbox and enter the code exactly as shown.
          </p>
        </div>
        {requestState.code ? (
          <p
            role="status"
            className="rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-900"
          >
            Development OTP: <strong>{requestState.code}</strong>
          </p>
        ) : null}
        {verifyState.error ? (
          <p
            role="alert"
            aria-live="polite"
            className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {verifyState.error}
          </p>
        ) : null}
        <button
          type="submit"
          disabled={verifyPending}
          className="w-full rounded-lg bg-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-200 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {verifyPending ? "Signing in…" : "Sign in"}
        </button>
      </form>
    );
  }

  return (
    <form action={requestAction} className="space-y-6">
      <div>
        <label
          htmlFor="email"
          className="block text-sm font-medium text-zinc-900"
        >
          WeThinkCode_ email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="student123@student.wethinkcode.co.za"
          aria-describedby="email-help"
          aria-invalid={requestState.error ? true : undefined}
          className="mt-2 w-full rounded-lg border border-zinc-300 bg-white px-4 py-3 text-base text-zinc-950 outline-none transition focus:border-indigo-600 focus:ring-4 focus:ring-indigo-100"
        />
        <p id="email-help" className="mt-2 text-sm text-zinc-500">
          Use a @student.wethinkcode.co.za student or @wethinkcode.co.za staff
          email address.
        </p>
      </div>
      {requestState.error ? (
        <p
          role="alert"
          aria-live="polite"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {requestState.error}
        </p>
      ) : null}
      <button
        type="submit"
        disabled={requestPending}
        className="w-full rounded-lg bg-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-200 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {requestPending ? "Sending…" : "Send OTP"}
      </button>
    </form>
  );
}
