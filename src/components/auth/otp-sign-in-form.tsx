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
      <form action={verifyAction} className="space-y-5">
        <input type="hidden" name="email" value={requestState.email ?? ""} />
        <div>
          <label htmlFor="otp" className="block text-sm font-medium">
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
            className="mt-2 w-full rounded-md border border-zinc-300 px-3 py-2"
          />
        </div>
        {requestState.code ? (
          <p className="rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-900">
            Development OTP: <strong>{requestState.code}</strong>
          </p>
        ) : null}
        {verifyState.error ? (
          <p role="alert" className="text-sm text-red-600">
            {verifyState.error}
          </p>
        ) : null}
        <button
          type="submit"
          disabled={verifyPending}
          className="w-full rounded-md bg-zinc-900 px-4 py-2 text-white disabled:opacity-60"
        >
          {verifyPending ? "Signing in…" : "Sign in"}
        </button>
      </form>
    );
  }

  return (
    <form action={requestAction} className="space-y-5">
      <div>
        <label htmlFor="email" className="block text-sm font-medium">
          WeThinkCode_ email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="student@wethinkcode.co.za"
          className="mt-2 w-full rounded-md border border-zinc-300 px-3 py-2"
        />
      </div>
      {requestState.error ? (
        <p role="alert" className="text-sm text-red-600">
          {requestState.error}
        </p>
      ) : null}
      <button
        type="submit"
        disabled={requestPending}
        className="w-full rounded-md bg-zinc-900 px-4 py-2 text-white disabled:opacity-60"
      >
        {requestPending ? "Sending…" : "Send OTP"}
      </button>
    </form>
  );
}
