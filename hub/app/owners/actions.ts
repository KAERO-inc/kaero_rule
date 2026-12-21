"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { audit } from "@/lib/audit";
import { requireStaff } from "@/lib/auth";
import { findDuplicates } from "@/lib/duplicates";
import { readOwner } from "@/lib/forms";
import { mergeOwner } from "@/lib/merge";
import { canMerge } from "@/lib/permissions";
import { getRepository } from "@/lib/repo";
import type { PartyFormState } from "../customers/actions";

export async function saveOwner(_prev: PartyFormState, f: FormData): Promise<PartyFormState> {
  const me = await requireStaff();
  const repo = getRepository();
  const id = String(f.get("id") ?? "");
  const { value, errors } = readOwner(f);
  const values: Record<string, string> = {};
  for (const [k, v] of f.entries()) if (typeof v === "string") values[k] = v;
  if (Object.keys(errors).length) return { errors, values, message: "入力を確かめてください" };

  if (f.get("confirmed") !== "yes") {
    const all = await repo.listOwners();
    const hits = findDuplicates(
      { id, phone: value.phone, email: value.email, kana: value.nameKana, city: value.city, street: value.street },
      all.map((o) => ({ ...o, kana: o.nameKana })),
    );
    if (hits.length) {
      return {
        values,
        duplicates: hits.map((h) => ({ id: h.item.id, name: h.item.name, reasons: h.reasons })),
        message: "似たオーナーがいます。同じ人かどうか確かめてください",
      };
    }
  }

  let savedId = id;
  if (id) {
    await repo.updateOwner(id, value, me.id);
    await audit(repo, me, "オーナーを変更", "owner", id);
  } else {
    const o = await repo.createOwner(value, me.id);
    savedId = o.id;
    await audit(repo, me, "オーナーを登録", "owner", o.id);
  }
  revalidatePath("/owners");
  redirect(`/owners/${savedId}?saved=1`);
}

export async function mergeOwnerAction(f: FormData) {
  const me = await requireStaff();
  const fromId = String(f.get("fromId") ?? "");
  const intoId = String(f.get("intoId") ?? "").trim().toUpperCase();
  if (!canMerge(me)) redirect(`/owners/${fromId}?error=forbidden`);
  const repo = getRepository();
  try {
    await mergeOwner(repo, fromId, intoId, me.id);
  } catch (e) {
    redirect(`/owners/${fromId}?error=merge&reason=${encodeURIComponent(e instanceof Error ? e.message : "")}`);
  }
  await audit(repo, me, "オーナーを統合", "owner", fromId, `統合先 ${intoId}`);
  revalidatePath("/owners");
  redirect(`/owners/${intoId}?merged=${fromId}`);
}
