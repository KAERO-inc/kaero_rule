"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { isAppKey } from "@/lib/apps";
import { audit } from "@/lib/audit";
import { requireStaff } from "@/lib/auth";
import { findDuplicates } from "@/lib/duplicates";
import { readCustomer, type Errors } from "@/lib/forms";
import { mergeCustomer } from "@/lib/merge";
import { customerKana, customerName } from "@/lib/names";
import { canMerge } from "@/lib/permissions";
import { getRepository } from "@/lib/repo";
import type { RefKind } from "@/lib/types";

export interface PartyFormState {
  errors?: Errors;
  message?: string;
  duplicates?: { id: string; name: string; reasons: string[] }[];
  values?: Record<string, string>;
}

function snapshot(f: FormData): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of f.entries()) if (typeof v === "string") out[k] = v;
  return out;
}

/** 顧客を登録・変更する。登録の前に重複の候補を出し、人が「別の人」と判断したら登録する */
export async function saveCustomer(_prev: PartyFormState, f: FormData): Promise<PartyFormState> {
  const me = await requireStaff();
  const repo = getRepository();
  const id = String(f.get("id") ?? "");
  const { value, errors } = readCustomer(f);
  const values = snapshot(f);
  if (Object.keys(errors).length) return { errors, values, message: "入力を確かめてください" };

  if (f.get("confirmed") !== "yes") {
    const all = await repo.listCustomers();
    const hits = findDuplicates(
      { id, phone: value.phone, email: value.email, kana: customerKana(value), city: value.city, street: value.street },
      all.map((c) => ({ ...c, kana: customerKana(c) })),
    );
    if (hits.length) {
      return {
        values,
        duplicates: hits.map((h) => ({ id: h.item.id, name: customerName(h.item), reasons: h.reasons })),
        message: "似た顧客がいます。同じ人かどうか確かめてください",
      };
    }
  }

  let savedId = id;
  if (id) {
    await repo.updateCustomer(id, value, me.id);
    await audit(repo, me, "顧客を変更", "customer", id);
  } else {
    const c = await repo.createCustomer(value, me.id);
    savedId = c.id;
    await audit(repo, me, "顧客を登録", "customer", c.id);
  }
  revalidatePath("/customers");
  redirect(`/customers/${savedId}?saved=1`);
}

/** ID対応表に1件足す（顧客・オーナー共通） */
export async function addRef(f: FormData) {
  const me = await requireStaff();
  const repo = getRepository();
  const masterId = String(f.get("masterId") ?? "");
  const kind = String(f.get("kind") ?? "customer") as RefKind;
  const system = String(f.get("system") ?? "");
  const externalId = String(f.get("externalId") ?? "").trim();
  const back = String(f.get("back") ?? "/");
  if (!masterId || !isAppKey(system) || !externalId) redirect(`${back}?error=ref`);
  try {
    await repo.addRef({ kind, masterId, system, externalId, note: String(f.get("note") ?? "").trim() }, me.id);
  } catch {
    redirect(`${back}?error=refdup`);
  }
  await audit(repo, me, "ID対応を追加", kind, masterId, `${system}:${externalId}`);
  revalidatePath(back);
  redirect(back);
}

/** ID対応を解除（責任者以上） */
export async function removeRef(f: FormData) {
  const me = await requireStaff();
  const back = String(f.get("back") ?? "/");
  if (!canMerge(me)) redirect(`${back}?error=forbidden`);
  const repo = getRepository();
  const id = String(f.get("refId") ?? "");
  await repo.removeRef(id);
  await audit(repo, me, "ID対応を解除", "ref", id, String(f.get("label") ?? ""));
  revalidatePath(back);
  redirect(back);
}

/** 顧客を統合（責任者以上）。統合された側は消さずに残す */
export async function mergeCustomerAction(f: FormData) {
  const me = await requireStaff();
  const fromId = String(f.get("fromId") ?? "");
  const intoId = String(f.get("intoId") ?? "").trim().toUpperCase();
  if (!canMerge(me)) redirect(`/customers/${fromId}?error=forbidden`);
  const repo = getRepository();
  try {
    await mergeCustomer(repo, fromId, intoId, me.id);
  } catch (e) {
    redirect(`/customers/${fromId}?error=merge&reason=${encodeURIComponent(e instanceof Error ? e.message : "")}`);
  }
  await audit(repo, me, "顧客を統合", "customer", fromId, `統合先 ${intoId}`);
  revalidatePath("/customers");
  redirect(`/customers/${intoId}?merged=${fromId}`);
}
