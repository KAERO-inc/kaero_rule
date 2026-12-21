import { NextResponse, type NextRequest } from "next/server";
import { audit } from "@/lib/audit";
import { getLogin } from "@/lib/auth";
import { getRepository } from "@/lib/repo";
import { getServerSupabase } from "@/lib/supabase/server";

/** Googleでログインしたあとに戻ってくるところ */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get("code");
  const nextParam = searchParams.get("next");
  const next = nextParam && nextParam.startsWith("/") && !nextParam.startsWith("//") && !nextParam.startsWith("/\\") ? nextParam : "/";
  if (code) {
    const supabase = await getServerSupabase();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      const { staff, problem } = await getLogin();
      if (!staff) return NextResponse.redirect(`${origin}/login?error=${problem === "none" ? "failed" : problem}`);
      await audit(getRepository(), staff, "ログイン", "staff", staff.id, "Googleログイン");
      return NextResponse.redirect(`${origin}${next}`);
    }
  }
  return NextResponse.redirect(`${origin}/login?error=failed`);
}
