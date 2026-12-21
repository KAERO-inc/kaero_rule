"use client";
import Link from "next/link";
import { useActionState, useState } from "react";
import { saveCustomer, type PartyFormState } from "@/app/customers/actions";
import type { Customer } from "@/lib/types";
import { Field, Select } from "./Field";
import { SubmitButton } from "./SubmitButton";

type Values = Partial<Record<keyof Customer, string>>;

export function CustomerForm({ initial, staff }: { initial?: Customer; staff: { id: string; name: string }[] }) {
  const [state, action] = useActionState<PartyFormState, FormData>(saveCustomer, {});
  const v: Values = { prefecture: "神奈川県", ...(initial as unknown as Values), ...(state.values as Values) };
  const [kind, setKind] = useState(v.kind === "法人" ? "法人" : "個人");
  const e = state.errors ?? {};

  return (
    <form action={action} className="form card">
      {initial && <input type="hidden" name="id" value={initial.id} />}
      {state.message && !state.duplicates && (
        <div className="wide notice notice-danger" role="alert">{state.message}</div>
      )}
      {state.duplicates && (
        <div className="wide notice notice-pending" role="status">
          <strong>{state.message}</strong>
          <ul>
            {state.duplicates.map((d) => (
              <li key={d.id}>
                <Link href={`/customers/${d.id}`} target="_blank">
                  {d.id} {d.name}
                </Link>
                （同じ：{d.reasons.join("・")}）
              </li>
            ))}
          </ul>
          <p style={{ margin: "8px 0 0" }}>
            同じ人なら、この登録はやめて上の顧客を使ってください。別の人なら「別の人なので保存する」を押してください。
          </p>
        </div>
      )}

      <div className="field wide">
        <span className="label">
          種類<span className="req">必須</span>
        </span>
        <div className="checks" role="radiogroup">
          {(["個人", "法人"] as const).map((k) => (
            <label key={k}>
              <input type="radio" name="kind" value={k} checked={kind === k} onChange={() => setKind(k)} />
              {k}
            </label>
          ))}
        </div>
      </div>

      {kind === "個人" ? (
        <>
          <Field label="姓" name="lastName" defaultValue={v.lastName} required error={e.lastName} />
          <Field label="名" name="firstName" defaultValue={v.firstName} required error={e.firstName} />
          <Field label="姓（カナ）" name="lastNameKana" defaultValue={v.lastNameKana} />
          <Field label="名（カナ）" name="firstNameKana" defaultValue={v.firstNameKana} />
        </>
      ) : (
        <>
          <Field label="会社名" name="companyName" defaultValue={v.companyName} required error={e.companyName} />
          <Field label="会社名（カナ）" name="companyNameKana" defaultValue={v.companyNameKana} />
          <Field label="担当者名" name="contactName" defaultValue={v.contactName} />
        </>
      )}

      <Field label="電話番号" name="phone" type="tel" inputMode="tel" defaultValue={v.phone} error={e.phone} hint="ハイフンはあってもなくても大丈夫です" />
      <Field label="メールアドレス" name="email" type="email" inputMode="email" defaultValue={v.email} error={e.email} />
      <Field label="郵便番号" name="postalCode" inputMode="numeric" defaultValue={v.postalCode} error={e.postalCode} />
      <Field label="都道府県" name="prefecture" defaultValue={v.prefecture} />
      <Field label="市区町村" name="city" defaultValue={v.city} placeholder="例：川崎市幸区" />
      <Field label="町名・番地" name="street" defaultValue={v.street} />
      <Field label="建物名・部屋番号" name="building" defaultValue={v.building} />

      <Select label="担当" name="staffId" defaultValue={v.staffId} options={[{ value: "", label: "（なし）" }, ...staff.map((s) => ({ value: s.id, label: s.name }))]} />
      <Field label="反響元・きっかけ" name="source" defaultValue={v.source} placeholder="例：ホームページ、紹介" />
      <Select
        label="ランク"
        name="rank"
        defaultValue={v.rank}
        options={[{ value: "", label: "（なし）" }, { value: "A", label: "A" }, { value: "B", label: "B" }, { value: "C", label: "C" }]}
      />
      <Field label="メモ" name="note" type="textarea" defaultValue={v.note} wide />

      <div className="form-actions">
        {state.duplicates ? (
          <>
            <SubmitButton name="confirmed" value="yes">別の人なので保存する</SubmitButton>
            <Link className="btn" href={initial ? `/customers/${initial.id}` : "/customers"}>
              やめる
            </Link>
          </>
        ) : (
          <>
            <SubmitButton>{initial ? "変更を保存する" : "登録する"}</SubmitButton>
            <Link className="btn" href={initial ? `/customers/${initial.id}` : "/customers"}>
              戻る
            </Link>
          </>
        )}
      </div>
    </form>
  );
}
