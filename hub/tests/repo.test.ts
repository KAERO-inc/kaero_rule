import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { createMemoryRepository } from "@/lib/repo/memory";
import { mergeCustomer } from "@/lib/merge";
import type { NewCustomer } from "@/lib/repo/types";

const blank: NewCustomer = {
  kind: "個人", lastName: "新規", firstName: "太郎", lastNameKana: "", firstNameKana: "", companyName: "", companyNameKana: "",
  contactName: "", phone: "", email: "", postalCode: "", prefecture: "", city: "", street: "", building: "", staffId: "",
  source: "", rank: "", note: "",
};

describe("ダミーのデータの出入り口", () => {
  it("顧客IDは CU- の連番で続く", async () => {
    const repo = createMemoryRepository();
    const c = await repo.createCustomer(blank, "ST-001");
    expect(c.id).toBe("CU-000006");
    expect((await repo.createCustomer(blank, "ST-001")).id).toBe("CU-000007");
  });
  it("社員のメールは重ならない", async () => {
    const repo = createMemoryRepository();
    await expect(
      repo.createStaff({ name: "x", nameKana: "", email: "osada@example.com", role: "staff", apps: [], realEstateAgentNumber: "", active: true, sortOrder: 0 }),
    ).rejects.toThrow();
  });
  it("同じシステムの同じIDは二重にひも付けない", async () => {
    const repo = createMemoryRepository();
    await expect(repo.addRef({ kind: "customer", masterId: "CU-000002", system: "kokyaku", externalId: "cu01", note: "" }, "ST-001")).rejects.toThrow();
  });
});

describe("統合（ルールブック 10-3）", () => {
  it("統合された側は消さずに残り、ID対応と進捗は統合先へ移る", async () => {
    const repo = createMemoryRepository();
    await mergeCustomer(repo, "CU-000001", "CU-000002", "ST-001");
    const from = await repo.getCustomer("CU-000001");
    expect(from?.mergedInto).toBe("CU-000002");
    expect((await repo.listRefs({ masterId: "CU-000002" })).map((r) => r.externalId).sort()).toEqual(["c1", "cu01"]);
    expect((await repo.listProgress()).filter((p) => p.customerId === "CU-000001")).toHaveLength(0);
  });
  it("自分自身・統合済みへは統合できない", async () => {
    const repo = createMemoryRepository();
    await expect(mergeCustomer(repo, "CU-000001", "CU-000001", "ST-001")).rejects.toThrow();
    await mergeCustomer(repo, "CU-000001", "CU-000002", "ST-001");
    await expect(mergeCustomer(repo, "CU-000003", "CU-000001", "ST-001")).rejects.toThrow();
    await expect(mergeCustomer(repo, "CU-000001", "CU-000003", "ST-001")).rejects.toThrow();
  });
});

describe("デザイン", () => {
  it("hub の tokens.css は design/tokens.css と同じ（正本は design/）", () => {
    const a = readFileSync(new URL("../app/tokens.css", import.meta.url), "utf8");
    const b = readFileSync(new URL("../../design/tokens.css", import.meta.url), "utf8");
    expect(a).toBe(b);
  });
  it("主色は #162a4b", () => {
    const css = readFileSync(new URL("../../design/tokens.css", import.meta.url), "utf8");
    expect(css).toMatch(/--kaero-primary:\s*#162a4b;/);
  });
});
