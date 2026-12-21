import Link from "next/link";
import { saveStaff } from "@/app/staff/actions";
import { APPS } from "@/lib/apps";
import { ROLE_LABEL } from "@/lib/permissions";
import type { Staff } from "@/lib/types";
import { Field, Select } from "./Field";
import { SubmitButton } from "./SubmitButton";

export function StaffForm({ initial, isSelf }: { initial?: Staff; isSelf?: boolean }) {
  const apps = (initial?.apps ?? []) as string[];
  const all = apps.includes("*");
  return (
    <form action={saveStaff} className="form card">
      {initial && <input type="hidden" name="id" value={initial.id} />}
      <Field label="氏名" name="name" defaultValue={initial?.name} required />
      <Field label="氏名（カナ）" name="nameKana" defaultValue={initial?.nameKana} />
      <Field label="会社のメールアドレス（ログインに使う）" name="email" type="email" defaultValue={initial?.email} required wide />
      <Select
        label="役割"
        name="role"
        defaultValue={initial?.role ?? "staff"}
        options={(["staff", "manager", "admin"] as const).map((r) => ({ value: r, label: ROLE_LABEL[r] }))}
      />
      <Field label="宅建士の登録番号（宅建士のみ）" name="realEstateAgentNumber" defaultValue={initial?.realEstateAgentNumber} />
      <Field label="並び順" name="sortOrder" defaultValue={String(initial?.sortOrder ?? 0)} inputMode="numeric" />
      <div className="field wide">
        <span className="label">使ってよいシステム</span>
        <div className="checks">
          <label>
            <input type="checkbox" name="appsAll" defaultChecked={all} />
            すべて
          </label>
          {APPS.map((a) => (
            <label key={a.key}>
              <input type="checkbox" name="apps" value={a.key} defaultChecked={apps.includes(a.key)} />
              {a.name}
            </label>
          ))}
        </div>
        <span className="muted">管理者は、ここの選択にかかわらず全部使えます。</span>
      </div>
      <div className="field wide">
        <label className="row">
          <input type="checkbox" name="active" defaultChecked={initial ? initial.active : true} disabled={isSelf} />
          在籍中（はずすとログインできなくなります。退職しても名簿からは消しません）
        </label>
        {isSelf && <input type="hidden" name="active" value="on" />}
        {isSelf && <span className="muted">自分自身は無効にできません。また、役割は管理者のままになります。</span>}
      </div>
      <div className="form-actions">
        <SubmitButton>{initial ? "変更を保存する" : "登録する"}</SubmitButton>
        <Link className="btn" href="/staff">
          戻る
        </Link>
      </div>
    </form>
  );
}
