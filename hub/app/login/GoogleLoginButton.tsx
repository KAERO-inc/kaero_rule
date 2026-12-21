"use client";
import { useEffect, useState } from "react";
import { getBrowserSupabase } from "@/lib/supabase/browser";

export function GoogleLoginButton({ next, signOutFirst }: { next: string; signOutFirst: boolean }) {
  const [busy, setBusy] = useState(false);

  // 入れなかった人は、いったんログアウトしてアカウントを選び直せるようにする
  useEffect(() => {
    if (signOutFirst) getBrowserSupabase().auth.signOut();
  }, [signOutFirst]);

  async function login() {
    setBusy(true);
    const redirectTo = `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`;
    const { error } = await getBrowserSupabase().auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo, queryParams: { prompt: "select_account" } },
    });
    if (error) {
      setBusy(false);
      window.alert(`ログインを始められませんでした：${error.message}`);
    }
  }

  return (
    <button type="button" className="btn btn-primary" onClick={login} disabled={busy}>
      {busy ? "Googleに移動しています…" : "Googleでログイン"}
    </button>
  );
}
