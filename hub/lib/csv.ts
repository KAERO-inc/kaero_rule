// 書き出し用のCSV（Excelで文字化けしないよう、先頭にBOMを付ける）
import { formatDate, formatPhone } from "./format";
import { customerName } from "./names";
import type { Customer, Staff } from "./types";

export function csvCell(v: string): string {
  // 数式として読まれないように、= + - @ で始まる値は先頭に ' を付ける
  const safe = /^[=+\-@\t\r]/.test(v) ? `'${v}` : v;
  return /[",\n\r]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
}

export function toCsv(rows: string[][]): string {
  return "\uFEFF" + rows.map((r) => r.map(csvCell).join(",")).join("\r\n") + "\r\n";
}

export function customersCsv(customers: Customer[], staff: Staff[]): string {
  const head = ["顧客ID", "種類", "名前", "カナ", "担当者名（法人）", "電話", "メール", "郵便番号", "住所", "担当", "反響元", "ランク", "メモ", "登録日", "更新日"];
  const rows = customers.map((c) => [
    c.id,
    c.kind,
    customerName(c),
    c.kind === "法人" ? c.companyNameKana : `${c.lastNameKana} ${c.firstNameKana}`.trim(),
    c.contactName,
    formatPhone(c.phone),
    c.email,
    c.postalCode,
    [c.prefecture, c.city, c.street, c.building].filter(Boolean).join(""),
    staff.find((s) => s.id === c.staffId)?.name ?? "",
    c.source,
    c.rank,
    c.note,
    formatDate(c.createdAt),
    formatDate(c.updatedAt),
  ]);
  return toCsv([head, ...rows]);
}
