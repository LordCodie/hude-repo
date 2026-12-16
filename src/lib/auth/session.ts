import { auth } from "@/lib/auth/config";

export { isWeThinkCodeEmail } from "./email";

export type AppRole = "STUDENT" | "PEER_TUTOR" | "LEAD_TUTOR" | "ADMIN";

export type AppSessionUser = {
  id: string;
  name?: string | null;
  email?: string | null;
  image?: string | null;
  role: AppRole;
  sessionVersion: number;
};

export async function getSessionUser(): Promise<AppSessionUser | null> {
  const session = await auth();
  return session?.user ? (session.user as AppSessionUser) : null;
}

export function hasRole(
  user: Pick<AppSessionUser, "role">,
  roles: readonly AppRole[],
) {
  return roles.includes(user.role);
}
