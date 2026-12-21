import { redirect } from "next/navigation";
import { Notice } from "@/components/Notice";
import { SubmitButton } from "@/components/SubmitButton";
import { getLogin } from "@/lib/auth";
import { isSupabaseMode, missingEnv } from "@/lib/env";
import { ROLE_LABEL } from "@/lib/permissions";
import { getRepository } from "@/lib/repo";
import { dummyLogin } from "./actions";
import { GoogleLoginButton } from "./GoogleLoginButton";

const ERRORS: Record<string, string> = {
  domain: "会社のGoogleアカウント（会社のメールアドレス）でログインしてください。",
  staff: "このアカウントは社員名簿に登録されていません。管理者に登録を頼んでください。",
  inactive: "このアカウントは無効になっています。管理者に確認してください。",
  failed: "ログインできませんでした。もう一度お試しください。",
};

export default async function LoginPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const next = sp.next && sp.next.startsWith("/") && !sp.next.startsWith("//") ? sp.next : "/";
  const { staff } = await getLogin();
  if (staff) redirect(next);
  const missing = missingEnv();
  const error = sp.error ? ERRORS[sp.error] : "";

  return (
    <div className="login">
      <div className="login-card">
        <div className="login-logo">KAERO</div>
        <h1 style={{ fontSize: 18 }}>社内システムの入口（ハブ）</h1>
        {error && <Notice tone="danger">{error}</Notice>}
        {sp.signedout && <Notice tone="info">ログアウトしました。</Notice>}
        {isSupabaseMode ? (
          missing.length > 0 ? (
            <Notice tone="danger">設定が足りません：{missing.join("、")}（Vercelの環境変数を確認してください）</Notice>
          ) : (
            <>
              <GoogleLoginButton next={next} signOutFirst={sp.error === "domain" || sp.error === "staff" || sp.error === "inactive"} />
              <p className="muted">会社のGoogleアカウントでログインしてください。社員名簿に登録された人だけが使えます。</p>
            </>
          )
        ) : (
          <DummyLogin next={next} />
        )}
      </div>
    </div>
  );
}

async function DummyLogin({ next }: { next: string }) {
  const staff = (await getRepository().listStaff()).filter((s) => s.active);
  return (
    <>
      <Notice tone="pending">研修用（ダミーデータ）で動いています。見本の社員を選んで入ってください。</Notice>
      <div className="login-staff">
        {staff.map((s) => (
          <form key={s.id} action={dummyLogin}>
            <input type="hidden" name="staffId" value={s.id} />
            <input type="hidden" name="next" value={next} />
            <SubmitButton className="btn" pendingText="入っています…">
              {s.name}（{ROLE_LABEL[s.role]}）として入る
            </SubmitButton>
          </form>
        ))}
      </div>
    </>
  );
}
