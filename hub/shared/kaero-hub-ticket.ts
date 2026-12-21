/**
 * KAERO ハブの共通ログイン：受け取る側（各システム）にコピーして使うファイル
 * 正本：kaero_rule/hub/shared/kaero-hub-ticket.ts（直すときは正本を直して、各システムへ配り直す）
 * 手順：kaero_rule/docs/マスターシステム/05_各システムの受け口の付け方.md
 *
 * ・依存なし（Web Crypto だけ）。Next.js の Route Handler・proxy／middleware（Edge）・Node のどれでも動く
 * ・環境変数 HUB_SSO_SECRET（ハブの HUB_SSO_SECRET_○○ と同じ値、32文字以上）と HUB_APP_KEY（例 "kokyaku"）を使う
 */

export const HUB_SESSION_COOKIE = "kaero_hub_session";
export const HUB_SESSION_TTL_SECONDS = 8 * 60 * 60; // 8時間

export interface HubUser {
  staffId: string;
  email: string;
  name: string;
  role: string; // admin / manager / staff
  app: string;
  exp: number; // 期限（秒）
}

type Payload = {
  v: number; iss: string; aud: string; sub: string; email: string; name: string; role: string;
  iat: number; exp: number; jti: string;
};

const enc = new TextEncoder();
const dec = new TextDecoder();

function b64url(bytes: Uint8Array): string {
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromB64url(s: string): Uint8Array {
  const b64 = s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4);
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

async function hmac(secret: string, data: string): Promise<Uint8Array> {
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return new Uint8Array(await crypto.subtle.sign("HMAC", key, enc.encode(data)));
}

/** 長さが同じなら、中身によらず同じ時間で比べる */
function sameBytes(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let x = 0;
  for (let i = 0; i < a.length; i++) x |= a[i] ^ b[i];
  return x === 0;
}

async function verifySigned(token: string, secret: string, prefix: string): Promise<unknown | null> {
  if (!token || !secret || secret.length < 32) return null;
  const parts = token.split(".");
  if (parts.length !== 3 || parts[0] !== prefix) return null;
  let sig: Uint8Array;
  try {
    sig = fromB64url(parts[2]);
  } catch {
    return null;
  }
  const expect = await hmac(secret, `${parts[0]}.${parts[1]}`);
  if (!sameBytes(sig, expect)) return null;
  try {
    return JSON.parse(dec.decode(fromB64url(parts[1])));
  } catch {
    return null;
  }
}

// 使い捨て番号の記録（同じチケットの2回目を断る）。サーバーが複数あると完全ではないが、期限60秒で守る
const usedTickets = new Map<string, number>();
function markUsed(jti: string, exp: number, now: number): boolean {
  for (const [k, e] of usedTickets) if (e < now) usedTickets.delete(k);
  if (usedTickets.has(jti)) return false;
  usedTickets.set(jti, exp);
  return true;
}

/**
 * ハブから届いたチケットを確かめる。OKなら社員の情報、NGなら null。
 * 確かめること：署名・発行元・宛先（自分のシステムか）・期限・使い捨て
 */
export async function verifyHubTicket(
  ticket: string,
  secret: string,
  appKey: string,
  nowSeconds: number = Math.floor(Date.now() / 1000),
): Promise<HubUser | null> {
  const p = (await verifySigned(ticket, secret, "v1")) as Payload | null;
  if (!p || p.v !== 1 || p.iss !== "kaero-hub" || p.aud !== appKey) return null;
  if (typeof p.exp !== "number" || p.exp < nowSeconds || p.iat > nowSeconds + 30) return null;
  if (!p.jti || !markUsed(p.jti, p.exp, nowSeconds)) return null;
  return { staffId: p.sub, email: p.email, name: p.name, role: p.role, app: p.aud, exp: nowSeconds + HUB_SESSION_TTL_SECONDS };
}

/** 自分のシステムのログイン（クッキーの値）を作る。8時間有効 */
export async function createHubSession(user: HubUser, secret: string): Promise<string> {
  const body = b64url(enc.encode(JSON.stringify(user)));
  const sig = b64url(await hmac(secret, `s1.${body}`));
  return `s1.${body}.${sig}`;
}

/** クッキーの値を確かめる。OKなら社員の情報、NG・期限切れなら null */
export async function readHubSession(
  value: string | undefined,
  secret: string,
  appKey: string,
  nowSeconds: number = Math.floor(Date.now() / 1000),
): Promise<HubUser | null> {
  if (!value) return null;
  const u = (await verifySigned(value, secret, "s1")) as HubUser | null;
  if (!u || u.app !== appKey || typeof u.exp !== "number" || u.exp < nowSeconds) return null;
  return u;
}

/*
 * ── 使い方の例（Next.js App Router）──────────────────────────────
 *
 * 1) 受け口：app/api/hub-login/route.ts
 *
 *   import { NextResponse, type NextRequest } from "next/server";
 *   import { verifyHubTicket, createHubSession, HUB_SESSION_COOKIE, HUB_SESSION_TTL_SECONDS } from "@/lib/kaero-hub-ticket";
 *
 *   export async function POST(req: NextRequest) {
 *     const form = await req.formData();
 *     const secret = process.env.HUB_SSO_SECRET ?? "";
 *     const user = await verifyHubTicket(String(form.get("ticket") ?? ""), secret, process.env.HUB_APP_KEY ?? "");
 *     if (!user) return new NextResponse("ログインできませんでした。ハブからもう一度開いてください。", { status: 401 });
 *     const res = NextResponse.redirect(new URL("/", req.url), { status: 303 });
 *     res.cookies.set(HUB_SESSION_COOKIE, await createHubSession(user, secret), {
 *       httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: HUB_SESSION_TTL_SECONDS,
 *     });
 *     return res;
 *   }
 *
 * 2) 入口の確認：proxy.ts（Next.js 16）または middleware.ts（15）の先頭
 *
 *   const user = await readHubSession(req.cookies.get(HUB_SESSION_COOKIE)?.value, process.env.HUB_SSO_SECRET ?? "", process.env.HUB_APP_KEY ?? "");
 *   if (user) return NextResponse.next();          // ハブ経由のログイン済み
 *   // ここから下は今までのログイン（あれば）。なければハブへ戻す：
 *   return NextResponse.redirect(process.env.HUB_URL ?? "/");
 *   // ※ /api/hub-login は確認の対象から外す
 */
