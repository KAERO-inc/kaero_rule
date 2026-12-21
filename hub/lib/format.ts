// 画面に出すときの形（ルールブック 6-2・10-4）

/** 円の整数 → 34,800,000円 */
export function formatYen(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return "";
  return `${Math.round(value).toLocaleString("ja-JP")}円`;
}

/** YYYY-MM-DD または ISO日時 → 2026/12/01 */
export function formatDate(value: string | null | undefined): string {
  if (!value) return "";
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  if (!m) return "";
  if (value.length > 10) {
    // 日時は日本時間の日付にする
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return "";
    const jst = new Date(d.getTime() + 9 * 60 * 60 * 1000);
    return `${jst.getUTCFullYear()}/${pad(jst.getUTCMonth() + 1)}/${pad(jst.getUTCDate())}`;
  }
  return `${m[1]}/${m[2]}/${m[3]}`;
}

/** ISO日時 → 2026/12/01 09:30（日本時間） */
export function formatDateTime(value: string | null | undefined): string {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  const jst = new Date(d.getTime() + 9 * 60 * 60 * 1000);
  return `${jst.getUTCFullYear()}/${pad(jst.getUTCMonth() + 1)}/${pad(jst.getUTCDate())} ${pad(jst.getUTCHours())}:${pad(jst.getUTCMinutes())}`;
}

/** 数字だけの電話番号 → ハイフン付き（よくある形だけ。わからなければそのまま） */
export function formatPhone(digits: string | null | undefined): string {
  if (!digits) return "";
  const d = digits.replace(/\D/g, "");
  if (/^0[789]0\d{8}$/.test(d)) return `${d.slice(0, 3)}-${d.slice(3, 7)}-${d.slice(7)}`; // 携帯
  if (/^0120\d{6}$/.test(d)) return `${d.slice(0, 4)}-${d.slice(4, 7)}-${d.slice(7)}`;
  if (/^0[36]\d{8}$/.test(d)) return `${d.slice(0, 2)}-${d.slice(2, 6)}-${d.slice(6)}`; // 東京・大阪
  if (/^0\d{9}$/.test(d)) return `${d.slice(0, 3)}-${d.slice(3, 6)}-${d.slice(6)}`; // 044-123-4567 など
  return d;
}

/** 数字7桁の郵便番号 → 〒212-0000 */
export function formatPostal(digits: string | null | undefined): string {
  if (!digits) return "";
  const d = digits.replace(/\D/g, "");
  return d.length === 7 ? `〒${d.slice(0, 3)}-${d.slice(3)}` : d;
}

/** 今日（日本時間）を YYYY-MM-DD で */
export function todayJst(now: Date = new Date()): string {
  const jst = new Date(now.getTime() + 9 * 60 * 60 * 1000);
  return `${jst.getUTCFullYear()}-${pad(jst.getUTCMonth() + 1)}-${pad(jst.getUTCDate())}`;
}

function pad(n: number): string {
  return String(n).padStart(2, "0");
}
