import Link from "next/link";
import { Badge } from "@/components/Badge";
import { Notice } from "@/components/Notice";
import { APPS, appSecret, appUrl } from "@/lib/apps";
import { requireStaff } from "@/lib/auth";
import { isSupabaseMode } from "@/lib/env";
import { formatDate, todayJst } from "@/lib/format";
import { canUseApp } from "@/lib/permissions";
import { dueState } from "@/lib/progress";
import { getRepository } from "@/lib/repo";

export default async function PortalPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const me = await requireStaff("/");
  const repo = getRepository();
  const [progress, customers] = await Promise.all([repo.listProgress(), repo.listCustomers()]);
  const today = todayJst();
  const open = progress.filter((p) => !p.closed);
  const mine = open.filter((p) => p.staffId === me.id).sort((a, b) => (a.dueDate || "9999").localeCompare(b.dueDate || "9999"));
  const overdue = open.filter((p) => dueState(p.dueDate, today) === "期限切れ");
  const apps = APPS.filter((a) => canUseApp(me, a.key));

  return (
    <main>
      {sp.error === "forbidden" && <Notice tone="danger">この画面を開く権限がありません。</Notice>}
      {sp.error === "app" && <Notice tone="danger">このシステムを使う権限がないか、URLが設定されていません。</Notice>}
      <h1>{me.name}さん、おつかれさまです</h1>

      <div className="stats">
        <Link className="stat" href="/progress?staff=me">
          自分の進捗<b>{mine.length}</b>
        </Link>
        <Link className="stat" href="/progress?due=overdue">
          期限切れ（全体）<b>{overdue.length}</b>
        </Link>
        <Link className="stat" href="/customers">
          顧客<b>{customers.filter((c) => !c.mergedInto).length}</b>
        </Link>
      </div>

      <h2>システム</h2>
      {apps.length === 0 && <p className="muted">使えるシステムがまだありません。管理者に頼んでください。</p>}
      <div className="grid">
        {apps.map((a) => {
          const url = appUrl(a);
          const sso = isSupabaseMode && !!appSecret(a);
          return (
            <div key={a.key} className="card app-card">
              <div className="row">
                <Badge tone={a.group === "賃貸管理" ? "secondary" : "primary"}>{a.group}</Badge>
                <span className="muted">{a.owner}</span>
              </div>
              <h3>{a.name}</h3>
              <p>{a.description}</p>
              <div className="actions row">
                {url ? (
                  // チケットを作るので、先読みしない <a> を使う
                  <a className="btn btn-primary" href={`/sso/${a.key}`} target="_blank" rel="noopener">
                    開く
                  </a>
                ) : (
                  <Badge tone="pending">URL未設定【要確認】</Badge>
                )}
                {url && <span className="muted">{sso ? "共通ログイン" : "リンクのみ"}</span>}
              </div>
            </div>
          );
        })}
      </div>

      <h2>自分の進捗（期限が近い順）</h2>
      {mine.length === 0 ? (
        <p className="muted">担当の進捗はありません。</p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>件名</th>
                <th>種類</th>
                <th>段階</th>
                <th className="num">期限</th>
              </tr>
            </thead>
            <tbody>
              {mine.slice(0, 10).map((p) => {
                const st = dueState(p.dueDate, today);
                return (
                  <tr key={p.id}>
                    <td>
                      <Link href={`/progress/${p.id}`}>{p.title}</Link>
                    </td>
                    <td className="nowrap">{p.kind}</td>
                    <td className="nowrap">{p.stage}</td>
                    <td className="num">
                      {formatDate(p.dueDate)} {st && <Badge tone={st === "期限切れ" ? "danger" : "warning"}>{st}</Badge>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
