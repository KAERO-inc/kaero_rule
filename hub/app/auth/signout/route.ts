import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { audit } from "@/lib/audit";
import { DUMMY_COOKIE, getLogin } from "@/lib/auth";
import { isSupabaseMode } from "@/lib/env";
import { getRepository } from "@/lib/repo";
import { getServerSupabase } from "@/lib/supabase/server";

/** ログアウト */
export async function POST(request: NextRequest) {
  const { staff } = await getLogin();
  if (staff) await audit(getRepository(), staff, "ログアウト", "staff", staff.id);
  if (isSupabaseMode) await (await getServerSupabase()).auth.signOut();
  else (await cookies()).delete(DUMMY_COOKIE);
  return NextResponse.redirect(new URL("/login?signedout=1", request.url), { status: 303 });
}
