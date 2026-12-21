import Link from "next/link";
import { notFound } from "next/navigation";
import { Notice } from "@/components/Notice";
import { RefsSection } from "@/components/RefsSection";
import { SubmitButton } from "@/components/SubmitButton";
import { requireStaff } from "@/lib/auth";
import { formatDateTime, formatPhone, formatPostal } from "@/lib/format";
import { address, staffName } from "@/lib/names";
import { canMerge } from "@/lib/permissions";
import { getRepository } from "@/lib/repo";
import { mergeOwnerAction } from "../actions";

export default async function OwnerPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const { id } = await params;
  const sp = await searchParams;
  const me = await requireStaff(`/owners/${id}`);
  const repo = getRepository();
  const [o, staff, refs, progress] = await Promise.all([repo.getOwner(id), repo.listStaff(), repo.listRefs({ masterId: id }), repo.listProgress()]);
  if (!o) notFound();
  const related = progress.filter((p) => p.ownerId === id);
  return (
    <main>
      {sp.saved && <Notice tone="success">保存しました。</Notice>}
      {sp.merged && <Notice tone="success">{sp.merged} をこのオーナーに統合しました。</Notice>}
      {sp.error === "merge" && <Notice tone="danger">統合できませんでした：{sp.reason}</Notice>}
      {sp.error === "forbidden" && <Notice tone="danger">この操作は責任者以上ができます。</Notice>}
      {sp.error === "refdup" && <Notice tone="danger">そのシステムのそのIDは、すでにひも付けられています。</Notice>}
      {o.mergedInto && (
        <Notice tone="pending">
          このオーナーは <Link href={`/owners/${o.mergedInto}`}>{o.mergedInto}</Link> に統合されています。
        </Notice>
      )}
      <div className="spread">
        <h1>
          {o.name} <span className="muted">{o.id}</span>
        </h1>
        {!o.mergedInto && (
          <Link className="btn" href={`/owners/${o.id}/edit`}>
            直す
          </Link>
        )}
      </div>
      <div className="card">
        <dl className="dl">
          <dt>種類</dt>
          <dd>{o.kind}</dd>
          <dt>カナ</dt>
          <dd>{o.nameKana}</dd>
          <dt>電話番号</dt>
          <dd>{formatPhone(o.phone)}</dd>
          <dt>メールアドレス</dt>
          <dd>{o.email}</dd>
          <dt>住所</dt>
          <dd>
            {formatPostal(o.postalCode)} {address(o)}
          </dd>
          <dt>担当</dt>
          <dd>{staffName(staff, o.staffId)}</dd>
          <dt>メモ</dt>
          <dd style={{ whiteSpace: "pre-wrap" }}>{o.note}</dd>
          <dt>最終更新</dt>
          <dd>
            {formatDateTime(o.updatedAt)}（{staffName(staff, o.updatedBy)}）
          </dd>
        </dl>
      </div>
      <RefsSection masterId={o.id} defaultKind="owner" refs={refs} back={`/owners/${o.id}`} canRemove={canMerge(me)} />
      <h2>進捗</h2>
      {related.length === 0 ? (
        <p className="muted">
          このオーナーの進捗はありません。<Link href={`/progress/new?ownerId=${o.id}&kind=管理`}>進捗を登録する</Link>
        </p>
      ) : (
        <ul>
          {related.map((p) => (
            <li key={p.id}>
              <Link href={`/progress/${p.id}`}>{p.title}</Link> — {p.kind}／{p.stage}
            </li>
          ))}
        </ul>
      )}
      {canMerge(me) && !o.mergedInto && (
        <section>
          <h2>ほかのオーナーに統合する</h2>
          <form action={mergeOwnerAction} className="filters">
            <input type="hidden" name="fromId" value={o.id} />
            <div className="field">
              <label htmlFor="intoId">
                統合先のオーナーID<span className="req">必須</span>
              </label>
              <input id="intoId" type="text" name="intoId" required placeholder="例：OW-000001" />
            </div>
            <SubmitButton className="btn btn-danger" pendingText="統合中…" confirmText="このオーナーを統合しますか？">
              統合する
            </SubmitButton>
          </form>
        </section>
      )}
    </main>
  );
}
