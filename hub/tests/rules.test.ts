import { describe, expect, it } from "vitest";
import { addressKey, findDuplicates } from "@/lib/duplicates";
import { canMerge, canUseApp, canViewAudit, hasRole, isCompanyEmail } from "@/lib/permissions";
import { dueState, isValidStage, stagesOf } from "@/lib/progress";
import { appSecret, appUrl, findApp } from "@/lib/apps";
import { readCustomer, readStaff } from "@/lib/forms";

const base = { phone: "", email: "", kana: "", city: "", street: "" };

describe("重複チェック（ルールブック 10-3）", () => {
  const all = [
    { ...base, id: "CU-000001", phone: "09000000001", email: "a@example.com", kana: "ミホンイチロウ", city: "川崎市幸区", street: "見本町1-2-3" },
    { ...base, id: "CU-000002", phone: "09000000002", kana: "シケンハナコ", city: "川崎市中原区", street: "見本町4" },
    { ...base, id: "CU-000003", phone: "09000000009", mergedInto: "CU-000001" },
  ];
  it("電話番号が同じ（ハイフン・全角は無視）", () => {
    const hits = findDuplicates({ ...base, phone: "090-0000-0001" }, all);
    expect(hits.map((h) => h.item.id)).toEqual(["CU-000001"]);
    expect(hits[0].reasons).toEqual(["電話番号"]);
  });
  it("メールが同じ（大文字小文字は無視）", () => {
    expect(findDuplicates({ ...base, email: "A@Example.com" }, all)[0].reasons).toEqual(["メールアドレス"]);
  });
  it("氏名カナ＋住所（町名まで）が同じ", () => {
    const hits = findDuplicates({ ...base, kana: "みほんいちろう", city: "川崎市幸区", street: "見本町9-9" }, all);
    expect(hits[0].reasons).toEqual(["氏名カナと住所"]);
  });
  it("カナが同じでも住所が違えば候補にしない", () => {
    expect(findDuplicates({ ...base, kana: "ミホンイチロウ", city: "横浜市西区", street: "見本町1" }, all)).toHaveLength(0);
  });
  it("自分自身・統合済みは候補にしない", () => {
    expect(findDuplicates({ ...base, id: "CU-000001", phone: "09000000001" }, all)).toHaveLength(0);
    expect(findDuplicates({ ...base, phone: "09000000009" }, all)).toHaveLength(0);
  });
  it("短すぎる電話番号では探さない", () => {
    expect(findDuplicates({ ...base, phone: "0900" }, all)).toHaveLength(0);
  });
  it("住所の比較は町名まで", () => {
    expect(addressKey("川崎市幸区", "見本町1-2-3")).toBe("川崎市幸区見本町");
  });
});

describe("役割と権限（03_共通ログイン仕様.md 3章）", () => {
  const admin = { role: "admin" as const, apps: [] as never[], active: true };
  const manager = { role: "manager" as const, apps: ["kokyaku"] as ["kokyaku"], active: true };
  const staff = { role: "staff" as const, apps: ["nyukyosha", "chinryo"] as ("nyukyosha" | "chinryo")[], active: true };
  it("役割の上下", () => {
    expect(hasRole(admin, "manager")).toBe(true);
    expect(hasRole(manager, "admin")).toBe(false);
    expect(hasRole(staff, "staff")).toBe(true);
    expect(hasRole(null, "staff")).toBe(false);
  });
  it("使ってよいシステム", () => {
    expect(canUseApp(admin, "zumen")).toBe(true);
    expect(canUseApp(staff, "chinryo")).toBe(true);
    expect(canUseApp(staff, "kokyaku")).toBe(false);
    expect(canUseApp({ role: "staff", apps: ["*"], active: true }, "kokyaku")).toBe(true);
    expect(canUseApp({ ...admin, active: false }, "kokyaku")).toBe(false);
  });
  it("統合・記録は責任者以上", () => {
    expect(canMerge(staff)).toBe(false);
    expect(canMerge(manager)).toBe(true);
    expect(canViewAudit(staff)).toBe(false);
  });
  it("会社のメールか", () => {
    expect(isCompanyEmail("a@kaero-08.com", "kaero-08.com")).toBe(true);
    expect(isCompanyEmail("A@KAERO-08.COM", "@kaero-08.com")).toBe(true);
    expect(isCompanyEmail("a@gmail.com", "kaero-08.com")).toBe(false);
    expect(isCompanyEmail("a@evil-kaero-08.com", "kaero-08.com")).toBe(false);
    expect(isCompanyEmail("a@kaero-08.com", "")).toBe(false); // 未設定ならだれも通さない
  });
});

describe("進捗", () => {
  it("段階", () => {
    expect(stagesOf("賃貸")[0]).toBe("申込");
    expect(isValidStage("売買", "契約")).toBe(true);
    expect(isValidStage("賃貸", "契約")).toBe(false);
  });
  it("期限の状態", () => {
    expect(dueState("2026-12-20", "2026-12-21")).toBe("期限切れ");
    expect(dueState("2026-12-21", "2026-12-21")).toBe("今日まで");
    expect(dueState("2026-12-28", "2026-12-21")).toBe("7日以内");
    expect(dueState("2026-12-29", "2026-12-21")).toBe("");
    expect(dueState("", "2026-12-21")).toBe("");
  });
});

describe("各システムの設定", () => {
  const kokyaku = findApp("kokyaku")!;
  it("URLは環境変数を優先し、末尾の / を取る", () => {
    expect(appUrl(kokyaku, {})).toBe("https://osada-kokyaku.vercel.app");
    expect(appUrl(kokyaku, { APP_URL_KOKYAKU: "https://kokyaku.example.com/" })).toBe("https://kokyaku.example.com");
  });
  it("短い秘密は使わない（32文字以上）", () => {
    expect(appSecret(kokyaku, { HUB_SSO_SECRET_KOKYAKU: "short" })).toBe("");
    expect(appSecret(kokyaku, { HUB_SSO_SECRET_KOKYAKU: "x".repeat(32) })).toBe("x".repeat(32));
  });
});

describe("入力の読み取り", () => {
  const fd = (o: Record<string, string | string[]>) => {
    const f = new FormData();
    for (const [k, v] of Object.entries(o)) for (const x of Array.isArray(v) ? v : [v]) f.append(k, x);
    return f;
  };
  it("顧客：個人は姓・名が必須、電話とメールの形をそろえる", () => {
    const r = readCustomer(fd({ kind: "個人", lastName: "見本", firstName: "", phone: "０９０-0000-0001", email: "X@Example.com" }));
    expect(r.errors.firstName).toBeTruthy();
    expect(r.value.phone).toBe("09000000001");
    expect(r.value.email).toBe("x@example.com");
  });
  it("顧客：法人は会社名が必須", () => {
    expect(readCustomer(fd({ kind: "法人" })).errors.companyName).toBeTruthy();
  });
  it("顧客：電話の桁が違えばエラー", () => {
    expect(readCustomer(fd({ kind: "個人", lastName: "a", firstName: "b", phone: "123" })).errors.phone).toBeTruthy();
  });
  it("社員：知らないシステムのキーは捨てる。すべてにチェックで *", () => {
    expect(readStaff(fd({ name: "a", email: "a@example.com", apps: ["kokyaku", "unknown"] })).value.apps).toEqual(["kokyaku"]);
    expect(readStaff(fd({ name: "a", email: "a@example.com", appsAll: "on", apps: ["kokyaku"] })).value.apps).toEqual(["*"]);
    expect(readStaff(fd({ name: "a", email: "bad" })).errors.email).toBeTruthy();
  });
});

import { csvCell, customersCsv } from "@/lib/csv";
import { canExport } from "@/lib/permissions";
import { DUMMY_CUSTOMERS, DUMMY_STAFF } from "@/lib/dummy-data";

describe("顧客の書き出し（ルールブック 10-5）", () => {
  it("書き出しは責任者以上", () => {
    expect(canExport({ role: "staff" })).toBe(false);
    expect(canExport({ role: "manager" })).toBe(true);
    expect(canExport({ role: "admin" })).toBe(true);
  });
  it("Excel向けにBOM付き、カンマ・改行・数式を安全にする", () => {
    expect(csvCell('a,"b"')).toBe('"a,""b"""');
    expect(csvCell("=SUM(A1)")).toBe("'=SUM(A1)");
    const csv = customersCsv(DUMMY_CUSTOMERS, DUMMY_STAFF);
    expect(csv.startsWith("\uFEFF顧客ID,")).toBe(true);
    expect(csv).toContain("CU-000001,個人,見本 一郎");
  });
});
