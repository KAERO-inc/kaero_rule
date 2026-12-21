// 役割とできること（docs/マスターシステム/03_共通ログイン仕様.md 3章）
import type { AppKey, Role, Staff } from "./types";

const LEVEL: Record<Role, number> = { staff: 1, manager: 2, admin: 3 };

export const ROLE_LABEL: Record<Role, string> = { admin: "管理者", manager: "責任者", staff: "社員" };

/** 役割が need 以上か */
export function hasRole(staff: Pick<Staff, "role"> | null | undefined, need: Role): boolean {
  if (!staff) return false;
  return LEVEL[staff.role] >= LEVEL[need];
}

/** そのシステムを使ってよいか（無効な社員は不可。管理者は全部） */
export function canUseApp(staff: Pick<Staff, "role" | "apps" | "active"> | null | undefined, app: AppKey): boolean {
  if (!staff || !staff.active) return false;
  if (staff.role === "admin") return true;
  const apps = staff.apps as string[];
  return apps.includes("*") || apps.includes(app);
}

/** 社員名簿・会社情報・権限を変えてよいか */
export const canManageStaff = (s: Pick<Staff, "role"> | null | undefined) => hasRole(s, "admin");
export const canEditCompany = (s: Pick<Staff, "role"> | null | undefined) => hasRole(s, "admin");
/** 操作の記録を見てよいか */
export const canViewAudit = (s: Pick<Staff, "role"> | null | undefined) => hasRole(s, "manager");
/** 顧客情報を書き出してよいか（責任者以上：2026-12-21 決定） */
export const canExport = (s: Pick<Staff, "role"> | null | undefined) => hasRole(s, "manager");
/** 顧客の統合・ID対応の解除をしてよいか */
export const canMerge = (s: Pick<Staff, "role"> | null | undefined) => hasRole(s, "manager");

/** 会社のメールか（ドメインが未設定ならだれも通さない） */
export function isCompanyEmail(email: string | null | undefined, domainSetting: string | null | undefined): boolean {
  const domain = (domainSetting ?? "").trim().toLowerCase().replace(/^@/, "");
  if (!domain || !email) return false;
  return email.trim().toLowerCase().endsWith(`@${domain}`);
}
