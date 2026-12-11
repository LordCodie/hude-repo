import { OtpSignInForm } from "@/components/auth/otp-sign-in-form";

export default function SignInPage() {
  return (
    <main className="flex min-h-screen items-center justify-center px-6">
      <section className="w-full max-w-md rounded-lg border border-zinc-200 p-6">
        <h1 className="text-2xl font-semibold">Sign in to HuDe</h1>
        <p className="mt-2 text-sm text-zinc-600">
          Use your WeThinkCode_ email to receive a one-time code.
        </p>
        <div className="mt-6">
          <OtpSignInForm />
        </div>
      </section>
    </main>
  );
}
