"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { audit } from "@/lib/audit";
import { requireRole } from "@/lib/auth";
import { readCompany } from "@/lib/forms";
import { getRepository } from "@/lib/repo";

export async function saveCompany(f: FormData) {
  const me = await requireRole("admin", "/company");
  const repo = getRepository();
  const value = readCompany(f);
  if (!value.name) redirect("/company?edit=1&error=name");
  await repo.updateCompany({ ...value, updatedBy: me.id });
  await audit(repo, me, "会社情報を変更", "company", "1");
  revalidatePath("/company");
  redirect("/company?saved=1");
}
