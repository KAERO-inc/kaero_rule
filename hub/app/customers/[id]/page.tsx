import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge } from "@/components/Badge";
import { Notice } from "@/components/Notice";
import { RefsSection } from "@/components/RefsSection";
import { SubmitButton } from "@/components/SubmitButton";
import { appName } from "@/lib/apps";
import { requireStaff } from "@/lib/auth";
import { formatDateTime, formatPhone, formatPostal } from "@/lib/format";
import { address, customerName, staffName } from "@/lib/names";
import { canMerge } from "@/lib/permissions";
import { getRepository } from "@/lib/repo";
import { mergeCustomerAction } from "../actions";

const ERRORS: Record<string, string> = {
  forbidden: "この操作は責任者以上ができます。",
  ref: "システムとIDを入れてください。",
  refdup: "そのシステムのそのIDは、すでに別の顧客などにひも付けられています。",
};

export default async function CustomerPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const { id } = await params;
  const sp = await searchParams;
  const me = await requireStaff(`/customers/${id}`);
  const repo = getRepository();
  const [c, staff, refs, progress] = await Promise.all([
    repo.getCustomer(id),
    repo.listStaff(),
    repo.listRefs({ masterId: id }),
    repo.listProgress(),
  ]);
  if (!c) notFound();
  const related = progress.filter((p) => p.customerId === id);

  return (
    <main>
      {sp.saved && <Notice tone="success">保存しました。</Notice>}
      {sp.merged && <Notice tone="success">{sp.merged} をこの顧客に統合しました。</Notice>}
      {sp.error === "merge" && <Notice tone="danger">統合できませんでした：{sp.reason}</Notice>}
      {sp.error && ERRORS[sp.error] && <Notice tone="danger">{ERRORS[sp.error]}</Notice>}
      {c.mergedInto && (
        <Notice tone="pending">
          この顧客は <Link href={`/customers/${c.mergedInto}`}>{c.mergedInto}</Link> に統合されています（記録として残しています）。
        </Notice>
      )}

      <div className="spread">
        <h1>
          {customerName(c)} <span className="muted">{c.id}</span>
        </h1>
        {!c.mergedInto && (
          <Link className="btn" href={`/customers/${c.id}/edit`}>
            直す
          </Link>
        )}
      </div>

      <div className="card">
        <dl className="dl">
          <dt>種類</dt>
          <dd>{c.kind}</dd>
          {c.kind === "個人" ? (
            <>
              <dt>カナ</dt>
              <dd>
                {c.lastNameKana} {c.firstNameKana}
              </dd>
            </>
          ) : (
            <>
              <dt>会社名（カナ）</dt>
              <dd>{c.companyNameKana}</dd>
              <dt>担当者名</dt>
              <dd>{c.contactName}</dd>
            </>
          )}
          <dt>電話番号</dt>
          <dd>{formatPhone(c.phone)}</dd>
          <dt>メールアドレス</dt>
          <dd>{c.email}</dd>
          <dt>住所</dt>
          <dd>
            {formatPostal(c.postalCode)} {address(c)}
          </dd>
          <dt>担当</dt>
          <dd>{staffName(staff, c.staffId)}</dd>
          <dt>反響元・きっかけ</dt>
          <dd>{c.source}</dd>
          <dt>ランク</dt>
          <dd>{c.rank}</dd>
          <dt>メモ</dt>
          <dd style={{ whiteSpace: "pre-wrap" }}>{c.note}</dd>
          <dt>登録</dt>
          <dd>
            {formatDateTime(c.createdAt)}（{staffName(staff, c.createdBy)}）
          </dd>
          <dt>最終更新</dt>
          <dd>
            {formatDateTime(c.updatedAt)}（{staffName(staff, c.updatedBy)}）
          </dd>
        </dl>
      </div>

      <RefsSection masterId={c.id} defaultKind="customer" refs={refs} back={`/customers/${c.id}`} canRemove={canMerge(me)} />

      <h2>進捗</h2>
      {related.length === 0 ? (
        <p className="muted">
          この顧客の進捗はありません。<Link href={`/progress/new?customerId=${c.id}`}>進捗を登録する</Link>
        </p>
      ) : (
        <ul>
          {related.map((p) => (
            <li key={p.id}>
              <Link href={`/progress/${p.id}`}>{p.title}</Link> — {p.kind}／{p.stage}
              {p.system && `／${appName(p.system)}`} {p.closed && <Badge tone="success">完了</Badge>}
            </li>
          ))}
        </ul>
      )}

      {canMerge(me) && !c.mergedInto && (
        <section>
          <h2>ほかの顧客に統合する</h2>
          <p className="muted">
            同じ人が2つ登録されていたときに使います。この顧客（{c.id}）は消さずに「統合済み」として残り、ID対応と進捗は統合先へ移ります。
          </p>
          <form action={mergeCustomerAction} className="filters">
            <input type="hidden" name="fromId" value={c.id} />
            <div className="field">
              <label htmlFor="intoId">
                統合先の顧客ID<span className="req">必須</span>
              </label>
              <input id="intoId" type="text" name="intoId" required placeholder="例：CU-000001" />
            </div>
            <SubmitButton className="btn btn-danger" pendingText="統合中…" confirmText="この顧客を統合しますか？元に戻すには管理者の作業が必要です。">
              統合する
            </SubmitButton>
          </form>
        </section>
      )}
    </main>
  );
}
