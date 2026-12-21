import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge } from "@/components/Badge";
import { Notice } from "@/components/Notice";
import { SubmitButton } from "@/components/SubmitButton";
import { appName } from "@/lib/apps";
import { requireStaff } from "@/lib/auth";
import { formatDate, formatDateTime, todayJst } from "@/lib/format";
import { customerName, staffName } from "@/lib/names";
import { dueState, stagesOf } from "@/lib/progress";
import { getRepository } from "@/lib/repo";
import { moveStage, toggleClosed } from "../actions";

export default async function ProgressPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const { id } = await params;
  const sp = await searchParams;
  await requireStaff(`/progress/${id}`);
  const repo = getRepository();
  const [p, staff, events] = await Promise.all([repo.getProgress(id), repo.listStaff(), repo.listProgressEvents(id)]);
  if (!p) notFound();
  const [customer, owner] = await Promise.all([
    p.customerId ? repo.getCustomer(p.customerId) : null,
    p.ownerId ? repo.getOwner(p.ownerId) : null,
  ]);
  const st = dueState(p.dueDate, todayJst());
  const stages = stagesOf(p.kind);
  const idx = stages.indexOf(p.stage);

  return (
    <main>
      {sp.saved && <Notice tone="success">保存しました。</Notice>}
      {sp.error === "stage" && <Notice tone="danger">段階を選び直してください。</Notice>}
      <div className="spread">
        <h1>
          {p.title} <span className="muted">{p.id}</span>
        </h1>
        <div className="row">
          <Link className="btn" href={`/progress/${p.id}/edit`}>
            直す
          </Link>
          <form action={toggleClosed}>
            <input type="hidden" name="id" value={p.id} />
            <SubmitButton className="btn" pendingText="変更中…">
              {p.closed ? "完了を取り消す" : "完了にする"}
            </SubmitButton>
          </form>
        </div>
      </div>
      <div className="card">
        <dl className="dl">
          <dt>状態</dt>
          <dd>{p.closed ? <Badge tone="success">完了</Badge> : <Badge tone="primary">進行中</Badge>}</dd>
          <dt>種類</dt>
          <dd>{p.kind}</dd>
          <dt>段階</dt>
          <dd>
            {p.stage}（{idx + 1}/{stages.length}）
          </dd>
          <dt>顧客</dt>
          <dd>{customer ? <Link href={`/customers/${customer.id}`}>{customerName(customer)}（{customer.id}）</Link> : ""}</dd>
          <dt>オーナー</dt>
          <dd>{owner ? <Link href={`/owners/${owner.id}`}>{owner.name}（{owner.id}）</Link> : ""}</dd>
          <dt>扱っているシステム</dt>
          <dd>
            {p.system ? appName(p.system) : ""} {p.externalId && <span className="muted">ID：{p.externalId}</span>}
          </dd>
          <dt>担当</dt>
          <dd>{staffName(staff, p.staffId)}</dd>
          <dt>期限</dt>
          <dd>
            {formatDate(p.dueDate)} {!p.closed && st && <Badge tone={st === "期限切れ" ? "danger" : "warning"}>{st}</Badge>}
          </dd>
          <dt>メモ</dt>
          <dd style={{ whiteSpace: "pre-wrap" }}>{p.note}</dd>
        </dl>
      </div>

      {!p.closed && (
        <section>
          <h2>段階を変える</h2>
          <form action={moveStage} className="filters">
            <input type="hidden" name="id" value={p.id} />
            <div className="field">
              <label htmlFor="stage">次の段階</label>
              <select id="stage" name="stage" defaultValue={stages[Math.min(idx + 1, stages.length - 1)]}>
                {stages.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </div>
            <div className="field" style={{ flex: 1, minWidth: 220 }}>
              <label htmlFor="note">メモ（あれば）</label>
              <input id="note" type="text" name="note" placeholder="例：媒介契約書を受領" />
            </div>
            <SubmitButton className="btn btn-primary" pendingText="記録中…">
              記録する
            </SubmitButton>
          </form>
        </section>
      )}

      <h2>これまでの動き</h2>
      {events.length === 0 ? (
        <p className="muted">まだ記録がありません。</p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>日時</th>
                <th>段階</th>
                <th>メモ</th>
                <th>した人</th>
              </tr>
            </thead>
            <tbody>
              {events.map((e) => (
                <tr key={e.id}>
                  <td className="nowrap">{formatDateTime(e.at)}</td>
                  <td>{e.fromStage && e.fromStage !== e.toStage ? `${e.fromStage} → ${e.toStage}` : e.toStage}</td>
                  <td>{e.note}</td>
                  <td className="nowrap">{staffName(staff, e.byStaffId)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
