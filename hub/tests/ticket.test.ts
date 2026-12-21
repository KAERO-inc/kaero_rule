import { describe, expect, it } from "vitest";
import { signTicket } from "@/lib/sso/ticket";
import { createHubSession, readHubSession, verifyHubTicket } from "@/shared/kaero-hub-ticket";

const SECRET = "test-secret-0123456789-abcdefghijklmnop";
const OTHER = "other-secret-0123456789-abcdefghijklmno";
const user = { aud: "kokyaku", sub: "ST-001", email: "a@example.com", name: "長田", role: "admin" };

describe("共通ログインのチケット（ハブ→各システム）", () => {
  it("ハブが作ったチケットを、受け取る側のコードで確かめられる", async () => {
    const now = 1_800_000_000;
    const t = await signTicket(user, SECRET, now);
    const u = await verifyHubTicket(t, SECRET, "kokyaku", now + 5);
    expect(u?.staffId).toBe("ST-001");
    expect(u?.role).toBe("admin");
  });
  it("同じチケットは2回使えない", async () => {
    const now = 1_800_000_100;
    const t = await signTicket(user, SECRET, now);
    expect(await verifyHubTicket(t, SECRET, "kokyaku", now)).not.toBeNull();
    expect(await verifyHubTicket(t, SECRET, "kokyaku", now)).toBeNull();
  });
  it("60秒を過ぎたら使えない", async () => {
    const now = 1_800_000_200;
    const t = await signTicket(user, SECRET, now);
    expect(await verifyHubTicket(t, SECRET, "kokyaku", now + 61)).toBeNull();
  });
  it("宛先が違うシステムでは使えない", async () => {
    const now = 1_800_000_300;
    const t = await signTicket(user, SECRET, now);
    expect(await verifyHubTicket(t, SECRET, "chinryo", now)).toBeNull();
  });
  it("秘密が違えば使えない（システムごとに別の秘密）", async () => {
    const now = 1_800_000_400;
    const t = await signTicket(user, SECRET, now);
    expect(await verifyHubTicket(t, OTHER, "kokyaku", now)).toBeNull();
  });
  it("書き換えたチケットは使えない", async () => {
    const now = 1_800_000_500;
    const t = await signTicket(user, SECRET, now);
    const [v, body, sig] = t.split(".");
    const json = JSON.parse(Buffer.from(body, "base64url").toString());
    json.role = "admin";
    json.sub = "ST-999";
    const forged = `${v}.${Buffer.from(JSON.stringify(json)).toString("base64url")}.${sig}`;
    expect(await verifyHubTicket(forged, SECRET, "kokyaku", now)).toBeNull();
    expect(await verifyHubTicket("", SECRET, "kokyaku", now)).toBeNull();
    expect(await verifyHubTicket("v1.abc", SECRET, "kokyaku", now)).toBeNull();
  });
  it("短い秘密ではチケットを作らない", async () => {
    await expect(signTicket(user, "short")).rejects.toThrow();
  });
});

describe("各システム側のログイン（8時間）", () => {
  it("作ったログインを確かめられ、期限・宛先・秘密が違えば断る", async () => {
    const now = 1_800_001_000;
    const t = await signTicket(user, SECRET, now);
    const u = (await verifyHubTicket(t, SECRET, "kokyaku", now))!;
    const cookie = await createHubSession(u, SECRET);
    expect((await readHubSession(cookie, SECRET, "kokyaku", now + 60))?.email).toBe("a@example.com");
    expect(await readHubSession(cookie, SECRET, "kokyaku", now + 8 * 3600 + 1)).toBeNull();
    expect(await readHubSession(cookie, SECRET, "zumen", now)).toBeNull();
    expect(await readHubSession(cookie, OTHER, "kokyaku", now)).toBeNull();
    // チケットをログインの代わりには使えない（形が違う）
    expect(await readHubSession(t, SECRET, "kokyaku", now)).toBeNull();
  });
});
