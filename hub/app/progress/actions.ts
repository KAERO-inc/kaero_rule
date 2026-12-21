"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { audit } from "@/lib/audit";
import { requireStaff } from "@/lib/auth";
import { readProgress, type Errors } from "@/lib/forms";
import { isValidStage } from "@/lib/progress";
import { getRepository } from "@/lib/repo";

export interface ProgressFormState {
  errors?: Errors;
  message?: string;
  values?: Record<string, string>;
}

export async function saveProgress(_prev: ProgressFormState, f: FormData): Promise<ProgressFormState> {
  const me = await requireStaff();
  const repo = getRepository();
  const id = String(f.get("id") ?? "");
  const { value, errors } = readProgress(f);
  const values: Record<string, string> = {};
  for (const [k, v] of f.entries()) if (typeof v === "string") values[k] = v;
  if (value.customerId && !(await repo.getCustomer(value.customerId))) errors.customerId = "この顧客IDは見つかりません";
  if (value.ownerId && !(await repo.getOwner(value.ownerId))) errors.ownerId = "このオーナーIDは見つかりません";
  if (Object.keys(errors).length) return { errors, values, message: "入力を確かめてください" };

  let savedId = id;
  if (id) {
    const before = await repo.getProgress(id);
    await repo.updateProgress(id, value, me.id);
    if (before && before.stage !== value.stage) {
      await repo.addProgressEvent({ progressId: id, fromStage: before.stage, toStage: value.stage, note: "", byStaffId: me.id });
    }
    await audit(repo, me, "進捗を変更", "progress", id);
  } else {
    const p = await repo.createProgress(value, me.id);
    savedId = p.id;
    await repo.addProgressEvent({ progressId: p.id, fromStage: "", toStage: p.stage, note: "登録", byStaffId: me.id });
    await audit(repo, me, "進捗を登録", "progress", p.id);
  }
  revalidatePath("/progress");
  redirect(`/progress/${savedId}?saved=1`);
}

/** 段階を進める・戻す（理由のメモを残せる） */
export async function moveStage(f: FormData) {
  const me = await requireStaff();
  const repo = getRepository();
  const id = String(f.get("id") ?? "");
  const to = String(f.get("stage") ?? "");
  const note = String(f.get("note") ?? "").trim();
  const p = await repo.getProgress(id);
  if (!p) redirect("/progress");
  if (!isValidStage(p.kind, to)) redirect(`/progress/${id}?error=stage`);
  if (to !== p.stage) {
    await repo.updateProgress(id, { stage: to }, me.id);
    await repo.addProgressEvent({ progressId: id, fromStage: p.stage, toStage: to, note, byStaffId: me.id });
    await audit(repo, me, "進捗の段階を変更", "progress", id, `${p.stage} → ${to}`);
  } else if (note) {
    await repo.addProgressEvent({ progressId: id, fromStage: p.stage, toStage: p.stage, note, byStaffId: me.id });
  }
  revalidatePath("/progress");
  redirect(`/progress/${id}`);
}

/** 完了にする／完了を取り消す */
export async function toggleClosed(f: FormData) {
  const me = await requireStaff();
  const repo = getRepository();
  const id = String(f.get("id") ?? "");
  const p = await repo.getProgress(id);
  if (!p) redirect("/progress");
  await repo.updateProgress(id, { closed: !p.closed }, me.id);
  await repo.addProgressEvent({ progressId: id, fromStage: p.stage, toStage: p.stage, note: p.closed ? "完了を取り消し" : "完了", byStaffId: me.id });
  await audit(repo, me, p.closed ? "進捗の完了を取り消し" : "進捗を完了", "progress", id);
  revalidatePath("/progress");
  redirect(`/progress/${id}`);
}
