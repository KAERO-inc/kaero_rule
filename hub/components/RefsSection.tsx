import { addRef, removeRef } from "@/app/customers/actions";
import { APPS, appName } from "@/lib/apps";
import { formatDate } from "@/lib/format";
import type { ExternalRef, RefKind } from "@/lib/types";
import { SubmitButton } from "./SubmitButton";

const KIND_OPTIONS: { value: RefKind; label: string }[] = [
  { value: "customer", label: "顧客" },
  { value: "owner", label: "オーナー" },
  { value: "contract", label: "契約" },
  { value: "deal", label: "案件" },
  { value: "property", label: "物件" },
  { value: "room", label: "部屋" },
];

/** ID対応表：このハブのIDと、各システムのIDのひも付け（各システムのデータは動かさない） */
export function RefsSection({
  masterId,
  defaultKind,
  refs,
  back,
  canRemove,
}: {
  masterId: string;
  defaultKind: RefKind;
  refs: ExternalRef[];
  back: string;
  canRemove: boolean;
}) {
  return (
    <section>
      <h2>各システムでのID（ID対応表）</h2>
      <p className="muted">各システムの中のデータは変えません。同じ人がどのシステムでどのIDかを記録します。</p>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>システム</th>
              <th>種類</th>
              <th>そのシステムでのID</th>
              <th>メモ</th>
              <th className="num">登録日</th>
              {canRemove && <th />}
            </tr>
          </thead>
          <tbody>
            {refs.map((r) => (
              <tr key={r.id}>
                <td className="nowrap">{appName(r.system)}</td>
                <td className="nowrap">{KIND_OPTIONS.find((k) => k.value === r.kind)?.label ?? r.kind}</td>
                <td className="nowrap">{r.externalId}</td>
                <td>{r.note}</td>
                <td className="num">{formatDate(r.createdAt)}</td>
                {canRemove && (
                  <td>
                    <form action={removeRef}>
                      <input type="hidden" name="refId" value={r.id} />
                      <input type="hidden" name="back" value={back} />
                      <input type="hidden" name="label" value={`${r.system}:${r.externalId}`} />
                      <SubmitButton className="btn btn-small btn-danger" pendingText="解除中…" confirmText="このひも付けを解除しますか？">
                        解除
                      </SubmitButton>
                    </form>
                  </td>
                )}
              </tr>
            ))}
            {refs.length === 0 && (
              <tr>
                <td colSpan={canRemove ? 6 : 5} className="muted">
                  まだひも付けがありません。
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <form action={addRef} className="filters" style={{ marginTop: 12 }}>
        <input type="hidden" name="masterId" value={masterId} />
        <input type="hidden" name="back" value={back} />
        <div className="field">
          <label htmlFor="ref-system">システム</label>
          <select id="ref-system" name="system">
            {APPS.map((a) => (
              <option key={a.key} value={a.key}>
                {a.name}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="ref-kind">種類</label>
          <select id="ref-kind" name="kind" defaultValue={defaultKind}>
            {KIND_OPTIONS.map((k) => (
              <option key={k.value} value={k.value}>
                {k.label}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="ref-ext">
            そのシステムでのID<span className="req">必須</span>
          </label>
          <input id="ref-ext" type="text" name="externalId" required placeholder="例：cu-t001" />
        </div>
        <div className="field">
          <label htmlFor="ref-note">メモ</label>
          <input id="ref-note" type="text" name="note" />
        </div>
        <SubmitButton className="btn" pendingText="追加中…">
          ひも付けを追加
        </SubmitButton>
      </form>
    </section>
  );
}
