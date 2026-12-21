// 動かし方の設定（値はすべて Vercel の環境変数。コードには書かない）

/** "supabase" のときだけデータベースとGoogleログインを使う。空なら研修用ダミー */
export const isSupabaseMode = process.env.NEXT_PUBLIC_DATA_MODE === "supabase";

export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_PUBLISHABLE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";

/** 足りない設定の名前（画面のお知らせ用。値は出さない） */
export function missingEnv(): string[] {
  if (!isSupabaseMode) return [];
  const missing: string[] = [];
  if (!SUPABASE_URL) missing.push("NEXT_PUBLIC_SUPABASE_URL");
  if (!SUPABASE_PUBLISHABLE_KEY) missing.push("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY");
  if (!(process.env.ALLOWED_EMAIL_DOMAIN ?? "").trim()) missing.push("ALLOWED_EMAIL_DOMAIN");
  return missing;
}
