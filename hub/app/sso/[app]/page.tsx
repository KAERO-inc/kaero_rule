import { redirect } from "next/navigation";
import { findApp, appSecret, appUrl } from "@/lib/apps";
import { audit } from "@/lib/audit";
import { requireStaff } from "@/lib/auth";
import { isSupabaseMode } from "@/lib/env";
import { canUseApp } from "@/lib/permissions";
import { getRepository } from "@/lib/repo";
import { signTicket } from "@/lib/sso/ticket";
import { AutoPost } from "./AutoPost";

export const dynamic = "force-dynamic";

/**
 * 各システムを開く（docs/マスターシステム/03_共通ログイン仕様.md 2章）
 * ・共通ログインの準備ができたシステム：60秒・1回だけのチケットを POST で渡す
 * ・まだのシステム：リンクで開くだけ（各システムの今のログインを使う）
 * ・研修用ダミーモードではチケットを出さない（本物のログインではないため）
 */
export default async function SsoPage({ params }: { params: Promise<{ app: string }> }) {
  const { app: key } = await params;
  const me = await requireStaff(`/sso/${key}`);
  const app = findApp(key);
  if (!app || !canUseApp(me, app.key)) redirect("/?error=app");
  const url = appUrl(app);
  if (!url) redirect("/?error=app");

  const repo = getRepository();
  const secret = appSecret(app);
  if (!isSupabaseMode || !secret) {
    await audit(repo, me, "システムを開く", "app", app.key, "リンクのみ");
    redirect(url);
  }
  const ticket = await signTicket({ aud: app.key, sub: me.id, email: me.email, name: me.name, role: me.role }, secret);
  await audit(repo, me, "システムを開く", "app", app.key, "共通ログイン");
  return <AutoPost action={`${url}${app.receiverPath}`} ticket={ticket} name={app.name} />;
}
