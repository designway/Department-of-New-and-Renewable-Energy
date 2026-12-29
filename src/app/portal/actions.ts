"use server";

import { redirect } from "next/navigation";
import { portalNext, signIn, signOut } from "@/lib/auth";
import { type Role } from "@/lib/mock-data";

export async function signInAs(role: Role, next?: string) {
  await signIn(role);
  redirect(portalNext(next));
}

export async function signOutAction() {
  await signOut();
  redirect("/portal");
}
