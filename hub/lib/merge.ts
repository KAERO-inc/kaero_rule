// 顧客・オーナーの統合（ルールブック 10-3）：統合された側は消さず、統合先を記録する。
// ID対応表と進捗のひも付けは統合先へ付け替える。
import type { Repository } from "./repo/types";

export async function mergeCustomer(repo: Repository, fromId: string, intoId: string, by: string): Promise<void> {
  if (fromId === intoId) throw new Error("同じ顧客には統合できません");
  const from = await repo.getCustomer(fromId);
  const into = await repo.getCustomer(intoId);
  if (!from || !into) throw new Error("顧客が見つかりません");
  if (from.mergedInto) throw new Error("この顧客はすでに統合されています");
  if (into.mergedInto) throw new Error(`統合先の顧客は、すでに ${into.mergedInto} に統合されています`);
  for (const r of await repo.listRefs({ masterId: fromId })) await repo.updateRefMaster(r.id, intoId);
  for (const p of await repo.listProgress()) if (p.customerId === fromId) await repo.updateProgress(p.id, { customerId: intoId }, by);
  await repo.updateCustomer(fromId, { mergedInto: intoId }, by);
}

export async function mergeOwner(repo: Repository, fromId: string, intoId: string, by: string): Promise<void> {
  if (fromId === intoId) throw new Error("同じオーナーには統合できません");
  const from = await repo.getOwner(fromId);
  const into = await repo.getOwner(intoId);
  if (!from || !into) throw new Error("オーナーが見つかりません");
  if (from.mergedInto) throw new Error("このオーナーはすでに統合されています");
  if (into.mergedInto) throw new Error(`統合先のオーナーは、すでに ${into.mergedInto} に統合されています`);
  for (const r of await repo.listRefs({ masterId: fromId })) await repo.updateRefMaster(r.id, intoId);
  for (const p of await repo.listProgress()) if (p.ownerId === fromId) await repo.updateProgress(p.id, { ownerId: intoId }, by);
  await repo.updateOwner(fromId, { mergedInto: intoId }, by);
}
