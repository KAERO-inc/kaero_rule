// マスターシステム（ハブ）の型。表の設計は kaero_rule/supabase/ と docs/マスターシステム/ を参照。

/** 役割：admin（管理者）> manager（責任者）> staff（社員） */
export type Role = "admin" | "manager" | "staff";

/** 各システムのキー（lib/apps.ts） */
export type AppKey = "kokyaku" | "baikei" | "shuueki" | "tsuikyaku" | "zumen" | "nyukyosha" | "chinryo";

/** 社員（common_staff） */
export interface Staff {
  id: string; // ST-001
  name: string;
  nameKana: string;
  email: string; // 小文字。ログインの鍵
  role: Role;
  apps: AppKey[] | ["*"]; // ["*"]＝すべて
  realEstateAgentNumber: string; // 宅建士の登録番号（宅建士でなければ空）
  active: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export type PartyKind = "個人" | "法人";

/** 顧客（common_customers） */
export interface Customer {
  id: string; // CU-000001
  kind: PartyKind;
  lastName: string;
  firstName: string;
  lastNameKana: string;
  firstNameKana: string;
  companyName: string;
  companyNameKana: string;
  contactName: string; // 法人の担当者
  phone: string; // 数字だけ
  email: string; // 小文字
  postalCode: string; // 数字7桁
  prefecture: string;
  city: string; // 例：川崎市幸区
  street: string;
  building: string;
  staffId: string; // 担当
  source: string; // 反響元・きっかけ
  rank: "" | "A" | "B" | "C";
  note: string;
  mergedInto: string; // 統合先の顧客ID（統合されていなければ空）
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  updatedBy: string;
}

/** オーナー（common_owners） */
export interface Owner {
  id: string; // OW-000001
  kind: PartyKind;
  name: string;
  nameKana: string;
  phone: string;
  email: string;
  postalCode: string;
  prefecture: string;
  city: string;
  street: string;
  building: string;
  staffId: string;
  note: string;
  mergedInto: string;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  updatedBy: string;
}

/** 会社情報（common_company。1行だけ） */
export interface Company {
  name: string;
  nameKana: string;
  representative: string;
  postalCode: string;
  address: string;
  tel: string;
  fax: string;
  email: string;
  website: string;
  license: string; // 宅地建物取引業 免許番号
  managementRegistration: string; // 賃貸住宅管理業 登録番号
  association: string; // 所属団体・保証協会
  invoiceNumber: string; // 適格請求書発行事業者 登録番号
  business: string;
  area: string;
  hours: string;
  holidays: string;
  updatedAt: string;
  updatedBy: string;
}

export type RefKind = "customer" | "owner" | "property" | "room" | "contract" | "deal" | "staff";

/** ID対応表（hub_external_refs）：ハブのID ⇔ 各システムのID */
export interface ExternalRef {
  id: string;
  kind: RefKind;
  masterId: string;
  system: AppKey;
  externalId: string;
  note: string;
  createdAt: string;
  createdBy: string;
}

export type ProgressKind = "売買" | "賃貸" | "管理" | "その他";

/** 進捗（hub_progress） */
export interface Progress {
  id: string; // PG-000001
  kind: ProgressKind;
  title: string;
  stage: string;
  customerId: string;
  ownerId: string;
  system: AppKey | "";
  externalId: string;
  staffId: string;
  dueDate: string; // YYYY-MM-DD（空可）
  note: string;
  closed: boolean;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  updatedBy: string;
}

/** 進捗の移り変わり（hub_progress_events） */
export interface ProgressEvent {
  id: string;
  progressId: string;
  fromStage: string;
  toStage: string;
  note: string;
  at: string;
  byStaffId: string;
}

/** 操作の記録（hub_audit_logs） */
export interface AuditLog {
  id: string;
  at: string;
  actorStaffId: string;
  actorEmail: string;
  action: string;
  targetKind: string;
  targetId: string;
  detail: string;
}
