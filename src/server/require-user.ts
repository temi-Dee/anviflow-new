import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { hasAnyRole } from "@/lib/utils";
import type { SessionUser } from "@/types";

export async function requireUser(allowed?: readonly string[]): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }
  if (allowed && !hasAnyRole(user.roles, allowed)) {
    redirect("/");
  }
  return user;
}
