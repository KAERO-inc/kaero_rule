// 保存する前の形をそろえる（ルールブック 10-4）

/** 全角の英数字・記号を半角に */
export function toHalfWidth(s: string): string {
  return s
    .replace(/[！-～]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0))
    .replace(/　/g, " ")
    .replace(/[－―‐ー−]/g, (c) => (c === "ー" ? c : "-"));
}

/** 電話番号：数字だけ */
export function normalizePhone(s: string | null | undefined): string {
  if (!s) return "";
  return toHalfWidth(s).replace(/\D/g, "");
}

/** メール：前後の空白を取り、小文字 */
export function normalizeEmail(s: string | null | undefined): string {
  if (!s) return "";
  return toHalfWidth(s).trim().toLowerCase();
}

/** 郵便番号：数字だけ */
export function normalizePostal(s: string | null | undefined): string {
  if (!s) return "";
  return toHalfWidth(s).replace(/\D/g, "");
}

/** ひらがな → カタカナ、空白を取る（カナの比較用） */
export function normalizeKana(s: string | null | undefined): string {
  if (!s) return "";
  return s
    .replace(/[ぁ-ゖ]/g, (c) => String.fromCharCode(c.charCodeAt(0) + 0x60))
    .replace(/[\s　]/g, "");
}

/** 前後の空白を取る（null は空文字） */
export function clean(s: unknown): string {
  return typeof s === "string" ? s.trim() : "";
}

/** 対応7区 */
export const WARDS = ["川崎区", "幸区", "中原区", "鶴見区", "神奈川区", "西区", "中区"] as const;
export type Ward = (typeof WARDS)[number] | "その他";

/** 市区町村から区を取り出す（対応7区でなければ「その他」） */
export function wardOf(city: string | null | undefined): Ward {
  if (!city) return "その他";
  // 「川崎市川崎区」「横浜市西区」などの最後の「〇〇区」
  const m = /([^市]+区)$/.exec(city.trim());
  const ward = m?.[1] ?? "";
  return (WARDS as readonly string[]).includes(ward) ? (ward as Ward) : "その他";
}
