"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { audit } from "@/lib/audit";
import { requireRole } from "@/lib/auth";
import { isCompanyEmail } from "@/lib/permissions";
import { readStaff } from "@/lib/forms";
import { isSupabaseMode } from "@/lib/env";
import { getRepository } from "@/lib/repo";

/** 社員を登録・変更（管理者だけ） */
export async function saveStaff(f: FormData) {
  const me = await requireRole("admin", "/staff");
  const repo = getRepository();
  const id = String(f.get("id") ?? "");
  const back = id ? `/staff/${id}` : "/staff";
  const { value, errors } = readStaff(f);
  const first = Object.values(errors)[0];
  if (first) redirect(`${back}?error=${encodeURIComponent(first)}`);
  if (isSupabaseMode && !isCompanyEmail(value.email, process.env.ALLOWED_EMAIL_DOMAIN)) {
    redirect(`${back}?error=${encodeURIComponent("会社のメールアドレス（会社のドメイン）で登録してください")}`);
  }
  // 自分自身を管理者から外したり無効にしたりしない（だれも管理できなくなるのを防ぐ）
  if (id === me.id) {
    value.role = "admin";
    value.active = true;
  }
  let savedId = id;
  try {
    if (id) {
      await repo.updateStaff(id, value);
    } else {
      savedId = (await repo.createStaff(value)).id;
    }
  } catch (e) {
    redirect(`${back}?error=${encodeURIComponent(e instanceof Error ? e.message : "保存できませんでした")}`);
  }
  const apps = (value.apps as string[]).join(",");
  await audit(repo, me, id ? "社員名簿を変更" : "社員を登録", "staff", savedId, `役割 ${value.role}／システム ${apps}／${value.active ? "有効" : "無効"}`);
  revalidatePath("/staff");
  redirect(`/staff?saved=${savedId}`);
}
