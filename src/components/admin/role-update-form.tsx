"use client";

import { useState, type FormEvent } from "react";

import type { AppRole } from "@/lib/auth/session";

const roleLabels: Record<AppRole, string> = {
  STUDENT: "Student",
  PEER_TUTOR: "Peer tutor",
  LEAD_TUTOR: "Lead tutor",
  ADMIN: "Administrator",
};

type RoleUpdateFormProps = {
  userId: string;
  currentRole: AppRole;
  isCurrentUser: boolean;
};

export function RoleUpdateForm({
  userId,
  currentRole: initialRole,
  isCurrentUser,
}: RoleUpdateFormProps) {
  const [currentRole, setCurrentRole] = useState(initialRole);
  const [selectedRole, setSelectedRole] = useState(initialRole);
  const [confirming, setConfirming] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string>();
  const [success, setSuccess] = useState<string>();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(undefined);
    setSuccess(undefined);

    if (pending || selectedRole === currentRole) {
      return;
    }

    if (confirming) {
      void updateRole();
      return;
    }
    setConfirming(true);
  }

  function changeSelection(role: AppRole) {
    setSelectedRole(role);
    setConfirming(false);
    setError(undefined);
    setSuccess(undefined);
  }

  async function updateRole() {
    setPending(true);
    try {
      const response = await fetch(
        `/api/admin/users/${encodeURIComponent(userId)}/role`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ role: selectedRole }),
        },
      );
      if (!response.ok) {
        setError(await getResponseError(response));
        setConfirming(false);
        return;
      }

      const body: unknown = await response.json();
      if (!isRoleUpdateResponse(body, userId, selectedRole)) {
        console.error("Admin role update API returned an invalid response");
        setError(
          "The role may have changed, but we could not confirm the result. Reload this page before trying again.",
        );
        setConfirming(false);
        return;
      }

      setCurrentRole(body.role);
      setSelectedRole(body.role);
      setConfirming(false);
      setSuccess(
        `${roleLabels[body.role]} role assigned. The user’s existing sessions have been signed out.`,
      );
    } catch (reason) {
      console.error("Admin role update request failed", reason);
      setError(
        "We could not confirm whether the role changed. Reload this page before trying again.",
      );
      setConfirming(false);
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4">
        <p className="text-sm font-medium text-zinc-500">Current role</p>
        <p className="mt-1 text-lg font-semibold text-zinc-950">
          {roleLabels[currentRole]}
        </p>
      </div>

      {isCurrentUser ? (
        <p
          role="status"
          className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-900"
        >
          You cannot change your own role. Ask another administrator to make
          this change.
        </p>
      ) : (
        <>
          {error ? (
            <p
              role="alert"
              aria-live="polite"
              className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-6 text-red-800"
            >
              {error}
            </p>
          ) : null}

          {success ? (
            <p
              role="status"
              aria-live="polite"
              className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm leading-6 text-emerald-800"
            >
              {success}
            </p>
          ) : null}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label
                htmlFor="user-role"
                className="block text-sm font-medium text-zinc-900"
              >
                Assign role
              </label>
              <select
                id="user-role"
                name="role"
                value={selectedRole}
                onChange={(event) => {
                  const role = event.target.value;
                  if (isAppRole(role)) {
                    changeSelection(role);
                  }
                }}
                disabled={pending || confirming}
                className="mt-2 min-h-12 w-full rounded-lg border border-zinc-300 bg-white px-4 py-3 text-base text-zinc-950 outline-none transition focus:border-indigo-600 focus:ring-4 focus:ring-indigo-100 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {Object.entries(roleLabels).map(([role, label]) => (
                  <option key={role} value={role}>
                    {label}
                  </option>
                ))}
              </select>
              <p className="mt-2 text-sm leading-6 text-zinc-500">
                Changing a role immediately signs out the user’s existing
                sessions.
              </p>
            </div>

            {confirming ? (
              <div
                role="status"
                className="rounded-xl border border-indigo-200 bg-indigo-50 p-4"
              >
                <h2 className="font-semibold text-indigo-950">
                  Confirm role change
                </h2>
                <p className="mt-1 text-sm leading-6 text-indigo-900">
                  Change this user from {roleLabels[currentRole]} to{" "}
                  {roleLabels[selectedRole]}? Their existing sessions will be
                  signed out. The last administrator cannot be removed.
                </p>
              </div>
            ) : null}

            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              {confirming ? (
                <button
                  type="button"
                  onClick={() => setConfirming(false)}
                  disabled={pending}
                  className="min-h-11 rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm font-semibold text-zinc-700 transition hover:bg-zinc-50 focus:outline-none focus:ring-4 focus:ring-indigo-100 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  Cancel
                </button>
              ) : null}
              <button
                type="submit"
                disabled={pending || selectedRole === currentRole}
                className="min-h-11 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-200 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {pending
                  ? "Saving role..."
                  : confirming
                    ? "Confirm role change"
                    : "Review role change"}
              </button>
            </div>
          </form>
        </>
      )}
    </div>
  );
}

async function getResponseError(response: Response) {
  try {
    const body: unknown = await response.json();
    if (
      isRecord(body) &&
      typeof body.error === "string" &&
      body.error.length > 0
    ) {
      return body.error;
    }
  } catch (reason) {
    console.error("Could not read admin role API error response", reason);
  }
  return `Request failed (HTTP ${response.status}). Please try again.`;
}

function isRoleUpdateResponse(
  value: unknown,
  userId: string,
  role: AppRole,
): value is { id: string; role: AppRole } {
  return (
    isRecord(value) &&
    value.id === userId &&
    value.role === role
  );
}

function isAppRole(value: string): value is AppRole {
  return Object.prototype.hasOwnProperty.call(roleLabels, value);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}
