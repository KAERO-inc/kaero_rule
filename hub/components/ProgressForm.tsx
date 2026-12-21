"use client";
import Link from "next/link";
import { useActionState, useState } from "react";
import { saveProgress, type ProgressFormState } from "@/app/progress/actions";
import { PROGRESS_KINDS, stagesOf } from "@/lib/progress";
import type { Progress, ProgressKind } from "@/lib/types";
import { Field, Select } from "./Field";
import { SubmitButton } from "./SubmitButton";

type Values = Partial<Record<keyof Progress, string>>;

export function ProgressForm({
  initial,
  defaults,
  staff,
  apps,
}: {
  initial?: Progress;
  defaults?: Values;
  staff: { id: string; name: string }[];
  apps: { key: string; name: string }[];
}) {
  const [state, action] = useActionState<ProgressFormState, FormData>(saveProgress, {});
  const v: Values = { ...defaults, ...(initial as unknown as Values), ...(state.values as Values) };
  const [kind, setKind] = useState<ProgressKind>((v.kind as ProgressKind) || "売買");
  const stages = stagesOf(kind);
  const e = state.errors ?? {};
  const back = initial ? `/progress/${initial.id}` : "/progress";

  return (
    <form action={action} className="form card">
      {initial && <input type="hidden" name="id" value={initial.id} />}
      {state.message && <div className="wide notice notice-danger" role="alert">{state.message}</div>}
      <div className="field">
        <label htmlFor="f-kind">
          種類<span className="req">必須</span>
        </label>
        <select id="f-kind" name="kind" value={kind} onChange={(ev) => setKind(ev.target.value as ProgressKind)}>
          {PROGRESS_KINDS.map((k) => (
            <option key={k}>{k}</option>
          ))}
        </select>
      </div>
      <Field label="件名" name="title" defaultValue={v.title} required error={e.title} placeholder="例：〇〇様 マンション売却" />
      <Select
        key={kind}
        label="段階"
        name="stage"
        required
        defaultValue={stages.includes(v.stage ?? "") ? v.stage : stages[0]}
        error={e.stage}
        options={stages.map((s) => ({ value: s, label: s }))}
      />
      <Select label="担当" name="staffId" defaultValue={v.staffId} options={[{ value: "", label: "（なし）" }, ...staff.map((s) => ({ value: s.id, label: s.name }))]} />
      <Field label="期限" name="dueDate" type="date" defaultValue={v.dueDate} />
      <Field label="顧客ID" name="customerId" defaultValue={v.customerId} error={e.customerId} placeholder="例：CU-000001" />
      <Field label="オーナーID" name="ownerId" defaultValue={v.ownerId} error={e.ownerId} placeholder="例：OW-000001" />
      <Select label="扱っているシステム" name="system" defaultValue={v.system} options={[{ value: "", label: "（なし）" }, ...apps.map((a) => ({ value: a.key, label: a.name }))]} />
      <Field label="そのシステムでのID" name="externalId" defaultValue={v.externalId} placeholder="例：dl01、t001" />
      <Field label="メモ" name="note" type="textarea" defaultValue={v.note} wide />
      <div className="form-actions">
        <SubmitButton>{initial ? "変更を保存する" : "登録する"}</SubmitButton>
        <Link className="btn" href={back}>
          戻る
        </Link>
      </div>
    </form>
  );
}
