import { describe, expect, it } from "vitest";
import { formatDate, formatDateTime, formatPhone, formatPostal, formatYen, todayJst } from "@/lib/format";
import { normalizeEmail, normalizeKana, normalizePhone, normalizePostal, wardOf } from "@/lib/normalize";
import { formatId, parseId, roomId } from "@/lib/ids";

describe("表示の形（ルールブック 6-2・10-4）", () => {
  it("金額はカンマ区切り＋円", () => {
    expect(formatYen(34800000)).toBe("34,800,000円");
    expect(formatYen(null)).toBe("");
  });
  it("日付は 2026/12/01", () => {
    expect(formatDate("2026-12-01")).toBe("2026/12/01");
    expect(formatDate("2026-11-30T16:00:00.000Z")).toBe("2026/12/01"); // 日本時間
    expect(formatDate("")).toBe("");
  });
  it("日時は日本時間", () => {
    expect(formatDateTime("2026-12-01T00:30:00.000Z")).toBe("2026/12/01 09:30");
  });
  it("今日は日本時間で決める", () => {
    expect(todayJst(new Date("2026-12-20T15:30:00Z"))).toBe("2026-12-21");
  });
  it("電話はハイフン付きで見せる", () => {
    expect(formatPhone("09012345678")).toBe("090-1234-5678");
    expect(formatPhone("0441234567")).toBe("044-123-4567");
    expect(formatPhone("0312345678")).toBe("03-1234-5678");
    expect(formatPhone("0120123456")).toBe("0120-123-456");
  });
  it("郵便番号", () => {
    expect(formatPostal("2120000")).toBe("〒212-0000");
  });
});

describe("保存する形", () => {
  it("電話は数字だけ（全角・ハイフンも）", () => {
    expect(normalizePhone("０９０－１２３４－５６７８")).toBe("09012345678");
    expect(normalizePhone("044-123-4567")).toBe("0441234567");
  });
  it("メールは小文字", () => {
    expect(normalizeEmail(" Taro@Example.COM ")).toBe("taro@example.com");
  });
  it("郵便番号は数字だけ", () => {
    expect(normalizePostal("〒212-0000")).toBe("2120000");
  });
  it("カナはひらがなもカタカナにそろえる", () => {
    expect(normalizeKana("みほん いちろう")).toBe("ミホンイチロウ");
  });
  it("区を取り出す（対応7区以外はその他）", () => {
    expect(wardOf("川崎市幸区")).toBe("幸区");
    expect(wardOf("横浜市神奈川区")).toBe("神奈川区");
    expect(wardOf("横浜市港北区")).toBe("その他");
    expect(wardOf("")).toBe("その他");
  });
});

describe("IDの決まり（ルールブック 10-2）", () => {
  it("形", () => {
    expect(formatId("customer", 123)).toBe("CU-000123");
    expect(formatId("staff", 1)).toBe("ST-001");
    expect(formatId("progress", 310)).toBe("PG-000310");
    expect(parseId("customer", "CU-000123")).toBe(123);
    expect(parseId("customer", "cu-t001")).toBeNull();
    expect(roomId("PR-000045", " 101 ")).toBe("PR-000045-101");
  });
});
