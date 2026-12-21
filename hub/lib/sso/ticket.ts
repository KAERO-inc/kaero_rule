// 共通ログインのチケット（docs/マスターシステム/03_共通ログイン仕様.md 2章）
// 形：v1.<中身(base64url)>.<署名(base64url)>　署名は HMAC-SHA256（システムごとに別の秘密）
// 受け取る側の確認コードは hub/shared/kaero-hub-ticket.ts（各システムにコピーする）

export const TICKET_TTL_SECONDS = 60;
export const TICKET_ISSUER = "kaero-hub";

export interface TicketPayload {
  v: 1;
  iss: typeof TICKET_ISSUER;
  aud: string; // 宛先システムのキー
  sub: string; // 社員ID
  email: string;
  name: string;
  role: string;
  iat: number; // 発行（秒）
  exp: number; // 期限（秒）
  jti: string; // 使い捨て番号
}

const enc = new TextEncoder();

export function base64url(bytes: Uint8Array): string {
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function fromBase64url(s: string): Uint8Array {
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

function randomId(): string {
  const b = new Uint8Array(16);
  crypto.getRandomValues(b);
  return base64url(b);
}

export async function signTicket(
  input: { aud: string; sub: string; email: string; name: string; role: string },
  secret: string,
  nowSeconds: number = Math.floor(Date.now() / 1000),
): Promise<string> {
  if (secret.length < 32) throw new Error("秘密の文字列が短すぎます（32文字以上）");
  const payload: TicketPayload = {
    v: 1,
    iss: TICKET_ISSUER,
    aud: input.aud,
    sub: input.sub,
    email: input.email,
    name: input.name,
    role: input.role,
    iat: nowSeconds,
    exp: nowSeconds + TICKET_TTL_SECONDS,
    jti: randomId(),
  };
  const body = base64url(enc.encode(JSON.stringify(payload)));
  const sig = base64url(await hmac(secret, `v1.${body}`));
  return `v1.${body}.${sig}`;
}
