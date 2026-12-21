import "server-only";
import type { Repository } from "./repo/types";
import type { Staff } from "./types";

/** 操作の記録を1行追記する（失敗しても操作自体は止めない。Vercelのログに残す） */
export async function audit(
  repo: Repository,
  actor: Pick<Staff, "id" | "email">,
  action: string,
  targetKind = "",
  targetId = "",
  detail = "",
): Promise<void> {
  try {
    await repo.addAudit({ actorStaffId: actor.id, actorEmail: actor.email, action, targetKind, targetId, detail });
  } catch (e) {
    console.warn("[hub] 操作の記録に失敗", action, targetId, e instanceof Error ? e.message : e);
  }
}
