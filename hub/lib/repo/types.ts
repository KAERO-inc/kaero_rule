// データの出入り口。研修中は memory（ダミー）、本番は supabase。画面はこの形だけを使う。
import type {
  AuditLog,
  Company,
  Customer,
  ExternalRef,
  Owner,
  Progress,
  ProgressEvent,
  RefKind,
  Staff,
} from "../types";

export type NewStaff = Omit<Staff, "id" | "createdAt" | "updatedAt">;
export type NewCustomer = Omit<Customer, "id" | "createdAt" | "updatedAt" | "createdBy" | "updatedBy" | "mergedInto">;
export type NewOwner = Omit<Owner, "id" | "createdAt" | "updatedAt" | "createdBy" | "updatedBy" | "mergedInto">;
export type NewProgress = Omit<Progress, "id" | "createdAt" | "updatedAt" | "createdBy" | "updatedBy" | "closed">;
export type NewRef = Omit<ExternalRef, "id" | "createdAt" | "createdBy">;
export type NewAudit = Omit<AuditLog, "id" | "at">;

export interface Repository {
  // 社員
  listStaff(): Promise<Staff[]>;
  getStaff(id: string): Promise<Staff | null>;
  getStaffByEmail(email: string): Promise<Staff | null>;
  createStaff(input: NewStaff): Promise<Staff>;
  updateStaff(id: string, input: Partial<NewStaff>): Promise<Staff>;

  // 会社情報
  getCompany(): Promise<Company>;
  updateCompany(input: Omit<Company, "updatedAt">): Promise<Company>;

  // 顧客
  listCustomers(): Promise<Customer[]>;
  getCustomer(id: string): Promise<Customer | null>;
  createCustomer(input: NewCustomer, by: string): Promise<Customer>;
  updateCustomer(id: string, input: Partial<NewCustomer> & { mergedInto?: string }, by: string): Promise<Customer>;

  // オーナー
  listOwners(): Promise<Owner[]>;
  getOwner(id: string): Promise<Owner | null>;
  createOwner(input: NewOwner, by: string): Promise<Owner>;
  updateOwner(id: string, input: Partial<NewOwner> & { mergedInto?: string }, by: string): Promise<Owner>;

  // ID対応表
  listRefs(filter?: { kind?: RefKind; masterId?: string }): Promise<ExternalRef[]>;
  addRef(input: NewRef, by: string): Promise<ExternalRef>;
  updateRefMaster(id: string, masterId: string): Promise<void>;
  removeRef(id: string): Promise<void>;

  // 進捗
  listProgress(): Promise<Progress[]>;
  getProgress(id: string): Promise<Progress | null>;
  createProgress(input: NewProgress, by: string): Promise<Progress>;
  updateProgress(id: string, input: Partial<NewProgress> & { closed?: boolean }, by: string): Promise<Progress>;
  listProgressEvents(progressId: string): Promise<ProgressEvent[]>;
  addProgressEvent(input: Omit<ProgressEvent, "id" | "at">): Promise<void>;

  // 操作の記録（追記だけ）
  addAudit(input: NewAudit): Promise<void>;
  listAudit(limit: number): Promise<AuditLog[]>;
}
