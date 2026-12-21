import "server-only";
// 本番：会社のSupabase。ログインした人として読み書きする（RLSの鍵が効く。supabase/03_security.sql）
import type { SupabaseClient } from "@supabase/supabase-js";
import { getServerSupabase } from "../supabase/server";
import * as R from "./rows";
import type { Repository } from "./types";

type Row = Record<string, unknown>;

function check<T>(res: { data: T; error: { message: string } | null }): T {
  if (res.error) throw new Error(`データベースのエラー：${res.error.message}`);
  return res.data;
}

async function nextId(db: SupabaseClient, kind: "customer" | "owner" | "progress" | "staff"): Promise<string> {
  return check(await db.rpc("hub_next_id", { p_kind: kind })) as string;
}

export function createSupabaseRepository(): Repository {
  const db = () => getServerSupabase();
  const now = () => new Date().toISOString();

  return {
    async listStaff() {
      const rows = check(await (await db()).from("common_staff").select("*").order("sort_order").order("id")) as Row[];
      return rows.map(R.staffFromRow);
    },
    async getStaff(id) {
      const row = check(await (await db()).from("common_staff").select("*").eq("id", id).maybeSingle()) as Row | null;
      return row ? R.staffFromRow(row) : null;
    },
    async getStaffByEmail(email) {
      const row = check(
        await (await db()).from("common_staff").select("*").eq("email", email.trim().toLowerCase()).maybeSingle(),
      ) as Row | null;
      return row ? R.staffFromRow(row) : null;
    },
    async createStaff(input) {
      const c = await db();
      const id = await nextId(c, "staff");
      const row = check(await c.from("common_staff").insert({ id, ...R.staffToRow(input) }).select("*").single()) as Row;
      return R.staffFromRow(row);
    },
    async updateStaff(id, input) {
      const row = check(
        await (await db()).from("common_staff").update({ ...R.staffToRow(input), updated_at: now() }).eq("id", id).select("*").single(),
      ) as Row;
      return R.staffFromRow(row);
    },

    async getCompany() {
      const row = check(await (await db()).from("common_company").select("*").eq("id", 1).maybeSingle()) as Row | null;
      return R.companyFromRow(row ?? { name: "株式会社KAERO" });
    },
    async updateCompany(input) {
      const row = check(await (await db()).from("common_company").upsert(R.companyToRow(input)).select("*").single()) as Row;
      return R.companyFromRow(row);
    },

    async listCustomers() {
      const rows = check(await (await db()).from("common_customers").select("*").order("id")) as Row[];
      return rows.map(R.customerFromRow);
    },
    async getCustomer(id) {
      const row = check(await (await db()).from("common_customers").select("*").eq("id", id).maybeSingle()) as Row | null;
      return row ? R.customerFromRow(row) : null;
    },
    async createCustomer(input, by) {
      const c = await db();
      const id = await nextId(c, "customer");
      const row = check(
        await c.from("common_customers").insert({ id, ...R.customerToRow({ ...input, createdBy: by, updatedBy: by }) }).select("*").single(),
      ) as Row;
      return R.customerFromRow(row);
    },
    async updateCustomer(id, input, by) {
      const row = check(
        await (await db())
          .from("common_customers")
          .update({ ...R.customerToRow({ ...input, updatedBy: by }), updated_at: now() })
          .eq("id", id)
          .select("*")
          .single(),
      ) as Row;
      return R.customerFromRow(row);
    },

    async listOwners() {
      const rows = check(await (await db()).from("common_owners").select("*").order("id")) as Row[];
      return rows.map(R.ownerFromRow);
    },
    async getOwner(id) {
      const row = check(await (await db()).from("common_owners").select("*").eq("id", id).maybeSingle()) as Row | null;
      return row ? R.ownerFromRow(row) : null;
    },
    async createOwner(input, by) {
      const c = await db();
      const id = await nextId(c, "owner");
      const row = check(
        await c.from("common_owners").insert({ id, ...R.ownerToRow({ ...input, createdBy: by, updatedBy: by }) }).select("*").single(),
      ) as Row;
      return R.ownerFromRow(row);
    },
    async updateOwner(id, input, by) {
      const row = check(
        await (await db())
          .from("common_owners")
          .update({ ...R.ownerToRow({ ...input, updatedBy: by }), updated_at: now() })
          .eq("id", id)
          .select("*")
          .single(),
      ) as Row;
      return R.ownerFromRow(row);
    },

    async listRefs(filter) {
      let q = (await db()).from("hub_external_refs").select("*").order("created_at");
      if (filter?.kind) q = q.eq("kind", filter.kind);
      if (filter?.masterId) q = q.eq("master_id", filter.masterId);
      return (check(await q) as Row[]).map(R.refFromRow);
    },
    async addRef(input, by) {
      const res = await (await db())
        .from("hub_external_refs")
        .insert({ kind: input.kind, master_id: input.masterId, system: input.system, external_id: input.externalId, note: input.note || null, created_by: by })
        .select("*")
        .single();
      if (res.error?.code === "23505") throw new Error("このシステムのこのIDは、すでにひも付けられています");
      return R.refFromRow(check(res) as Row);
    },
    async updateRefMaster(id, masterId) {
      check(await (await db()).from("hub_external_refs").update({ master_id: masterId }).eq("id", id));
    },
    async removeRef(id) {
      check(await (await db()).from("hub_external_refs").delete().eq("id", id));
    },

    async listProgress() {
      const rows = check(await (await db()).from("hub_progress").select("*").order("updated_at", { ascending: false })) as Row[];
      return rows.map(R.progressFromRow);
    },
    async getProgress(id) {
      const row = check(await (await db()).from("hub_progress").select("*").eq("id", id).maybeSingle()) as Row | null;
      return row ? R.progressFromRow(row) : null;
    },
    async createProgress(input, by) {
      const c = await db();
      const id = await nextId(c, "progress");
      const row = check(
        await c.from("hub_progress").insert({ id, ...R.progressToRow({ ...input, createdBy: by, updatedBy: by }) }).select("*").single(),
      ) as Row;
      return R.progressFromRow(row);
    },
    async updateProgress(id, input, by) {
      const row = check(
        await (await db())
          .from("hub_progress")
          .update({ ...R.progressToRow({ ...input, updatedBy: by }), updated_at: now() })
          .eq("id", id)
          .select("*")
          .single(),
      ) as Row;
      return R.progressFromRow(row);
    },
    async listProgressEvents(progressId) {
      const rows = check(
        await (await db()).from("hub_progress_events").select("*").eq("progress_id", progressId).order("at", { ascending: false }),
      ) as Row[];
      return rows.map(R.eventFromRow);
    },
    async addProgressEvent(input) {
      check(
        await (await db()).from("hub_progress_events").insert({
          progress_id: input.progressId,
          from_stage: input.fromStage || null,
          to_stage: input.toStage || null,
          note: input.note || null,
          by_staff_id: input.byStaffId,
        }),
      );
    },

    async addAudit(input) {
      check(
        await (await db()).from("hub_audit_logs").insert({
          actor_staff_id: input.actorStaffId,
          actor_email: input.actorEmail,
          action: input.action,
          target_kind: input.targetKind || null,
          target_id: input.targetId || null,
          detail: input.detail || null,
        }),
      );
    },
    async listAudit(limit) {
      const rows = check(await (await db()).from("hub_audit_logs").select("*").order("at", { ascending: false }).limit(limit)) as Row[];
      return rows.map(R.auditFromRow);
    },
  };
}
