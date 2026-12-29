import { cookies } from "next/headers";
import type { Role } from "./mock-data";
import { USER_COOKIE, findUser } from "./session";

/** Page to open after sign-in. Only portal pages are allowed, so a link cannot send the user to another site. */
export const portalNext = (next?: unknown) =>
  typeof next === "string" && next.startsWith("/portal/") ? next : "/portal/dashboard";

/** The role always comes from the user record, so the two cannot disagree. */
export async function getSession() {
  const user = findUser((await cookies()).get(USER_COOKIE)?.value);
  return { role: user?.role ?? null, user };
}

const demoUser: Record<Role, string> = {
  applicant: "usr-101",
  officer: "usr-201",
  admin: "usr-301",
  installer: "usr-401",
};

export async function signIn(role: Role) {
  (await cookies()).set(USER_COOKIE, demoUser[role], { path: "/", httpOnly: true, sameSite: "lax" });
}

export async function signOut() {
  (await cookies()).delete(USER_COOKIE);
}
