import { NextResponse, type NextRequest } from "next/server";
import { isCompanyEmail } from "@/lib/permissions";
import { staffFromRow } from "@/lib/repo/rows";
import { getServerSupabase } from "@/lib/supabase/server";

/**
 * Googleでログインしたあとに戻ってくるところ。
 * ログインしたばかりの接続（supabase）をそのまま使って、会社ドメイン・社員名簿を確かめ、ログインを記録する。
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get("code");
  const nextParam = searchParams.get("next");
  const next = nextParam && nextParam.startsWith("/") && !nextParam.startsWith("//") && !nextParam.startsWith("/\\") ? nextParam : "/";
  if (!code) return NextResponse.redirect(`${origin}/login?error=failed`);

  const supabase = await getServerSupabase();
  const { data, error } = await supabase.auth.exchangeCodeForSession(code);
  const email = (data.user?.email ?? "").toLowerCase();
  if (error || !email) return NextResponse.redirect(`${origin}/login?error=failed`);
  if (!isCompanyEmail(email, process.env.ALLOWED_EMAIL_DOMAIN)) return NextResponse.redirect(`${origin}/login?error=domain`);

  // 名簿にない・無効な人は、RLSの鍵により自分の行も読めない
  const { data: row } = await supabase.from("common_staff").select("*").eq("email", email).maybeSingle();
  if (!row) return NextResponse.redirect(`${origin}/login?error=staff`);
  const staff = staffFromRow(row);
  if (!staff.active) return NextResponse.redirect(`${origin}/login?error=inactive`);

  const { error: logError } = await supabase
    .from("hub_audit_logs")
    .insert({ actor_staff_id: staff.id, actor_email: email, action: "ログイン", target_kind: "staff", target_id: staff.id, detail: "Googleログイン" });
  if (logError) console.warn("[hub] ログインの記録に失敗", logError.message);
  return NextResponse.redirect(`${origin}${next}`);
}
