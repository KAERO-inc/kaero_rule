"use server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { audit } from "@/lib/audit";
import { DUMMY_COOKIE } from "@/lib/auth";
import { isSupabaseMode } from "@/lib/env";
import { getRepository } from "@/lib/repo";

/** 研修用のログイン（ダミーモードだけ） */
export async function dummyLogin(form: FormData) {
  if (isSupabaseMode) redirect("/login");
  const repo = getRepository();
  const staff = await repo.getStaff(String(form.get("staffId") ?? ""));
  if (!staff || !staff.active) redirect("/login?error=inactive");
  (await cookies()).set(DUMMY_COOKIE, staff.id, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 8 * 60 * 60 });
  await audit(repo, staff, "ログイン", "staff", staff.id, "研修用ログイン");
  const next = String(form.get("next") ?? "/");
  redirect(next.startsWith("/") && !next.startsWith("//") ? next : "/");
}
