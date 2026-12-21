// 研修用：サーバーのメモリに置くダミーのデータ。再起動するとダミーデータに戻る。
import { DUMMY_COMPANY, DUMMY_CUSTOMERS, DUMMY_OWNERS, DUMMY_PROGRESS, DUMMY_REFS, DUMMY_STAFF } from "../dummy-data";
import { formatId, parseId, type IdKind } from "../ids";
import type { AuditLog, Company, Customer, ExternalRef, Owner, Progress, ProgressEvent, Staff } from "../types";
import type { Repository } from "./types";

interface State {
  staff: Staff[];
  company: Company;
  customers: Customer[];
  owners: Owner[];
  refs: ExternalRef[];
  progress: Progress[];
  events: ProgressEvent[];
  audit: AuditLog[];
  seq: number;
}

function initialState(): State {
  const copy = <T>(v: T): T => structuredClone(v);
  return {
    staff: copy(DUMMY_STAFF),
    company: copy(DUMMY_COMPANY),
    customers: copy(DUMMY_CUSTOMERS),
    owners: copy(DUMMY_OWNERS),
    refs: copy(DUMMY_REFS),
    progress: copy(DUMMY_PROGRESS),
    events: [],
    audit: [],
    seq: 100,
  };
}

function nextId(list: { id: string }[], kind: IdKind): string {
  const max = list.reduce((m, x) => Math.max(m, parseId(kind, x.id) ?? 0), 0);
  return formatId(kind, max + 1);
}

export function createMemoryRepository(state: State = initialState()): Repository {
  const now = () => new Date().toISOString();
  const seq = (p: string) => `${p}-${++state.seq}`;
  const clone = <T>(v: T): T => structuredClone(v);
  const must = <T>(v: T | undefined, what: string): T => {
    if (!v) throw new Error(`${what}が見つかりません`);
    return v;
  };

  return {
    async listStaff() {
      return clone([...state.staff].sort((a, b) => a.sortOrder - b.sortOrder || a.id.localeCompare(b.id)));
    },
    async getStaff(id) {
      return clone(state.staff.find((s) => s.id === id) ?? null);
    },
    async getStaffByEmail(email) {
      const e = email.trim().toLowerCase();
      return clone(state.staff.find((s) => s.email === e) ?? null);
    },
    async createStaff(input) {
      if (state.staff.some((s) => s.email === input.email)) throw new Error("このメールアドレスはすでに登録されています");
      const s: Staff = { ...input, id: nextId(state.staff, "staff"), createdAt: now(), updatedAt: now() };
      state.staff.push(s);
      return clone(s);
    },
    async updateStaff(id, input) {
      const s = must(state.staff.find((x) => x.id === id), "社員");
      if (input.email && state.staff.some((x) => x.id !== id && x.email === input.email)) {
        throw new Error("このメールアドレスはすでに登録されています");
      }
      Object.assign(s, input, { updatedAt: now() });
      return clone(s);
    },

    async getCompany() {
      return clone(state.company);
    },
    async updateCompany(input) {
      state.company = { ...input, updatedAt: now() };
      return clone(state.company);
    },

    async listCustomers() {
      return clone(state.customers);
    },
    async getCustomer(id) {
      return clone(state.customers.find((c) => c.id === id) ?? null);
    },
    async createCustomer(input, by) {
      const c: Customer = { ...input, id: nextId(state.customers, "customer"), mergedInto: "", createdAt: now(), updatedAt: now(), createdBy: by, updatedBy: by };
      state.customers.push(c);
      return clone(c);
    },
    async updateCustomer(id, input, by) {
      const c = must(state.customers.find((x) => x.id === id), "顧客");
      Object.assign(c, input, { updatedAt: now(), updatedBy: by });
      return clone(c);
    },

    async listOwners() {
      return clone(state.owners);
    },
    async getOwner(id) {
      return clone(state.owners.find((o) => o.id === id) ?? null);
    },
    async createOwner(input, by) {
      const o: Owner = { ...input, id: nextId(state.owners, "owner"), mergedInto: "", createdAt: now(), updatedAt: now(), createdBy: by, updatedBy: by };
      state.owners.push(o);
      return clone(o);
    },
    async updateOwner(id, input, by) {
      const o = must(state.owners.find((x) => x.id === id), "オーナー");
      Object.assign(o, input, { updatedAt: now(), updatedBy: by });
      return clone(o);
    },

    async listRefs(filter) {
      return clone(
        state.refs.filter((r) => (!filter?.kind || r.kind === filter.kind) && (!filter?.masterId || r.masterId === filter.masterId)),
      );
    },
    async addRef(input, by) {
      if (state.refs.some((r) => r.system === input.system && r.kind === input.kind && r.externalId === input.externalId)) {
        throw new Error("このシステムのこのIDは、すでにひも付けられています");
      }
      const r: ExternalRef = { ...input, id: seq("RF"), createdAt: now(), createdBy: by };
      state.refs.push(r);
      return clone(r);
    },
    async updateRefMaster(id, masterId) {
      must(state.refs.find((r) => r.id === id), "ひも付け").masterId = masterId;
    },
    async removeRef(id) {
      state.refs = state.refs.filter((r) => r.id !== id);
    },

    async listProgress() {
      return clone(state.progress);
    },
    async getProgress(id) {
      return clone(state.progress.find((p) => p.id === id) ?? null);
    },
    async createProgress(input, by) {
      const p: Progress = { ...input, id: nextId(state.progress, "progress"), closed: false, createdAt: now(), updatedAt: now(), createdBy: by, updatedBy: by };
      state.progress.push(p);
      return clone(p);
    },
    async updateProgress(id, input, by) {
      const p = must(state.progress.find((x) => x.id === id), "進捗");
      Object.assign(p, input, { updatedAt: now(), updatedBy: by });
      return clone(p);
    },
    async listProgressEvents(progressId) {
      return clone(state.events.filter((e) => e.progressId === progressId).sort((a, b) => b.at.localeCompare(a.at)));
    },
    async addProgressEvent(input) {
      state.events.push({ ...input, id: seq("EV"), at: now() });
    },

    async addAudit(input) {
      state.audit.push({ ...input, id: seq("AU"), at: now() });
    },
    async listAudit(limit) {
      return clone([...state.audit].reverse().slice(0, limit));
    },
  };
}

// 開発中の再読み込みでも同じデータを使う
const g = globalThis as unknown as { __kaeroHubMemory?: Repository };
export function memoryRepository(): Repository {
  g.__kaeroHubMemory ??= createMemoryRepository();
  return g.__kaeroHubMemory;
}
