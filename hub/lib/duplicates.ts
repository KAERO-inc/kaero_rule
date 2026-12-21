// 登録の前の重複チェック（ルールブック 10-3）。同じ人かどうかは人が判断する。
import { normalizeEmail, normalizeKana, normalizePhone } from "./normalize";

export interface PartyLike {
  id?: string;
  phone: string;
  email: string;
  kana: string; // 氏名カナ（法人は会社名カナ）
  city: string;
  street: string;
  mergedInto?: string;
}

export type DuplicateReason = "電話番号" | "メールアドレス" | "氏名カナと住所";

export interface DuplicateHit<T> {
  item: T;
  reasons: DuplicateReason[];
}

/** 住所の比較用：市区町村＋番地の先頭（町名まで）。空白・全角を除く */
export function addressKey(city: string, street: string): string {
  const s = `${city}${street}`.replace(/[\s　]/g, "");
  // 数字が出てくる手前まで（＝町名まで）
  const m = /^[^0-9０-９]+/.exec(s);
  return (m ? m[0] : s).replace(/[丁目番地号の-]+$/, "");
}

/** 似た人を探す（自分自身・統合済みは除く） */
export function findDuplicates<T extends PartyLike>(input: PartyLike, all: T[]): DuplicateHit<T>[] {
  const phone = normalizePhone(input.phone);
  const email = normalizeEmail(input.email);
  const kana = normalizeKana(input.kana);
  const addr = addressKey(input.city, input.street);
  const hits: DuplicateHit<T>[] = [];
  for (const item of all) {
    if (item.mergedInto) continue;
    if (input.id && item.id === input.id) continue;
    const reasons: DuplicateReason[] = [];
    if (phone.length >= 10 && normalizePhone(item.phone) === phone) reasons.push("電話番号");
    if (email && normalizeEmail(item.email) === email) reasons.push("メールアドレス");
    if (kana && addr && normalizeKana(item.kana) === kana && addressKey(item.city, item.street) === addr) {
      reasons.push("氏名カナと住所");
    }
    if (reasons.length) hits.push({ item, reasons });
  }
  return hits;
}
