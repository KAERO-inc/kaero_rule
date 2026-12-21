// IDの決まり（ルールブック 10-2）：意味を持たせない・変えない・使い回さない

export const ID_PREFIX = {
  customer: "CU",
  owner: "OW",
  property: "PR",
  staff: "ST",
  progress: "PG",
} as const;

export type IdKind = keyof typeof ID_PREFIX;

const DIGITS: Record<IdKind, number> = { customer: 6, owner: 6, property: 6, staff: 3, progress: 6 };

/** 連番 → ID（例：customer, 123 → CU-000123） */
export function formatId(kind: IdKind, n: number): string {
  return `${ID_PREFIX[kind]}-${String(n).padStart(DIGITS[kind], "0")}`;
}

/** ID → 連番（形が違えば null） */
export function parseId(kind: IdKind, id: string): number | null {
  const m = new RegExp(`^${ID_PREFIX[kind]}-(\\d+)$`).exec(id);
  return m ? Number(m[1]) : null;
}

/** 部屋のID：物件ID＋部屋番号（例：PR-000045-101） */
export function roomId(propertyId: string, roomNumber: string): string {
  return `${propertyId}-${roomNumber.trim()}`;
}
