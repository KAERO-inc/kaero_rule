"use client";
import Link from "next/link";
import { useActionState } from "react";
import type { PartyFormState } from "@/app/customers/actions";
import { saveOwner } from "@/app/owners/actions";
import type { Owner } from "@/lib/types";
import { Field, Select } from "./Field";
import { SubmitButton } from "./SubmitButton";

type Values = Partial<Record<keyof Owner, string>>;

export function OwnerForm({ initial, staff }: { initial?: Owner; staff: { id: string; name: string }[] }) {
  const [state, action] = useActionState<PartyFormState, FormData>(saveOwner, {});
  const v: Values = { prefecture: "神奈川県", ...(initial as unknown as Values), ...(state.values as Values) };
  const e = state.errors ?? {};
  const back = initial ? `/owners/${initial.id}` : "/owners";

  return (
    <form action={action} className="form card">
      {initial && <input type="hidden" name="id" value={initial.id} />}
      {state.message && !state.duplicates && <div className="wide notice notice-danger" role="alert">{state.message}</div>}
      {state.duplicates && (
        <div className="wide notice notice-pending" role="status">
          <strong>{state.message}</strong>
          <ul>
            {state.duplicates.map((d) => (
              <li key={d.id}>
                <Link href={`/owners/${d.id}`} target="_blank">
                  {d.id} {d.name}
                </Link>
                （同じ：{d.reasons.join("・")}）
              </li>
            ))}
          </ul>
        </div>
      )}
      <Select label="種類" name="kind" defaultValue={v.kind ?? "個人"} required options={[{ value: "個人", label: "個人" }, { value: "法人", label: "法人" }]} />
      <Field label="名前（法人は会社名）" name="name" defaultValue={v.name} required error={e.name} />
      <Field label="名前（カナ）" name="nameKana" defaultValue={v.nameKana} />
      <Field label="電話番号" name="phone" type="tel" inputMode="tel" defaultValue={v.phone} error={e.phone} />
      <Field label="メールアドレス" name="email" type="email" inputMode="email" defaultValue={v.email} error={e.email} />
      <Field label="郵便番号" name="postalCode" inputMode="numeric" defaultValue={v.postalCode} error={e.postalCode} />
      <Field label="都道府県" name="prefecture" defaultValue={v.prefecture} />
      <Field label="市区町村" name="city" defaultValue={v.city} placeholder="例：川崎市幸区" />
      <Field label="町名・番地" name="street" defaultValue={v.street} />
      <Field label="建物名・部屋番号" name="building" defaultValue={v.building} />
      <Select label="担当" name="staffId" defaultValue={v.staffId} options={[{ value: "", label: "（なし）" }, ...staff.map((s) => ({ value: s.id, label: s.name }))]} />
      <Field label="メモ" name="note" type="textarea" defaultValue={v.note} wide />
      <p className="muted wide">口座などの情報は、入居者名簿（宮川さん）の画面で扱います。</p>
      <div className="form-actions">
        {state.duplicates ? (
          <SubmitButton name="confirmed" value="yes">別の人なので保存する</SubmitButton>
        ) : (
          <SubmitButton>{initial ? "変更を保存する" : "登録する"}</SubmitButton>
        )}
        <Link className="btn" href={back}>
          戻る
        </Link>
      </div>
    </form>
  );
}
