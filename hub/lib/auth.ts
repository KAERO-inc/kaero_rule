import "server-only";
// ログイン中の社員を決める（docs/マスターシステム/03_共通ログイン仕様.md）
// ・supabase モード：Googleログイン → 会社ドメイン → 社員名簿（有効）の順に確かめる
// ・ダミーモード：研修用。ログイン画面で見本の社員を選ぶ（クッキーに社員IDだけ）
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { isSupabaseMode } from "./env";
import { hasRole, isCompanyEmail } from "./permissions";
import { getRepository } from "./repo";
import { getServerSupabase } from "./supabase/server";
import type { Role, Staff } from "./types";

export const DUMMY_COOKIE = "kaero_hub_dummy";

export type LoginProblem = "none" | "domain" | "staff" | "inactive";

/** ログイン中の社員（いなければ null と理由） */
export async function getLogin(): Promise<{ staff: Staff | null; problem: LoginProblem; email: string }> {
  if (!isSupabaseMode) {
    const id = (await cookies()).get(DUMMY_COOKIE)?.value ?? "";
    if (!id) return { staff: null, problem: "none", email: "" };
    const staff = await getRepository().getStaff(id);
    if (!staff) return { staff: null, problem: "staff", email: "" };
    if (!staff.active) return { staff: null, problem: "inactive", email: staff.email };
    return { staff, problem: "none", email: staff.email };
  }
  const supabase = await getServerSupabase();
  const { data, error } = await supabase.auth.getUser();
  const email = (data.user?.email ?? "").toLowerCase();
  if (error || !data.user) return { staff: null, problem: "none", email: "" };
  if (!isCompanyEmail(email, process.env.ALLOWED_EMAIL_DOMAIN)) return { staff: null, problem: "domain", email };
  // RLS により、名簿にない・無効な人は自分の行も読めない
  const staff = await getRepository().getStaffByEmail(email).catch(() => null);
  if (!staff) return { staff: null, problem: "staff", email };
  if (!staff.active) return { staff: null, problem: "inactive", email };
  return { staff, problem: "none", email };
}

/** ログイン必須の画面で使う。いなければログイン画面へ */
export async function requireStaff(next?: string): Promise<Staff> {
  const { staff, problem } = await getLogin();
  if (!staff) {
    const q = new URLSearchParams();
    if (problem !== "none") q.set("error", problem);
    if (next && next.startsWith("/") && !next.startsWith("//")) q.set("next", next);
    redirect(`/login${q.size ? `?${q}` : ""}`);
  }
  return staff;
}

/** 役割が必要な画面で使う。足りなければトップへ */
export async function requireRole(role: Role, next?: string): Promise<Staff> {
  const staff = await requireStaff(next);
  if (!hasRole(staff, role)) redirect("/?error=forbidden");
  return staff;
}
