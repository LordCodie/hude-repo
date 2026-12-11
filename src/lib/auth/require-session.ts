import { redirect } from "next/navigation";

import { getSessionUser } from "@/lib/auth/session";

export async function requireSessionUser() {
  const user = await getSessionUser();
  if (!user) {
    redirect("/sign-in");
  }
  return user;
}
