import Link from "next/link";
import { Badge } from "@/components/Badge";
import { Field } from "@/components/Field";
import { Notice } from "@/components/Notice";
import { SubmitButton } from "@/components/SubmitButton";
import { requireStaff } from "@/lib/auth";
import { formatDateTime } from "@/lib/format";
import { staffName } from "@/lib/names";
import { canEditCompany } from "@/lib/permissions";
import { getRepository } from "@/lib/repo";
import type { Company } from "@/lib/types";
import { saveCompany } from "./actions";

const ITEMS: { key: keyof Company; label: string; wide?: boolean }[] = [
  { key: "name", label: "会社名" },
  { key: "nameKana", label: "会社名（カナ）" },
  { key: "representative", label: "代表者" },
  { key: "postalCode", label: "郵便番号" },
  { key: "address", label: "所在地", wide: true },
  { key: "tel", label: "電話" },
  { key: "fax", label: "FAX" },
  { key: "email", label: "メールアドレス" },
  { key: "website", label: "ホームページ" },
  { key: "license", label: "宅地建物取引業 免許番号" },
  { key: "managementRegistration", label: "賃貸住宅管理業 登録番号" },
  { key: "association", label: "所属団体・保証協会" },
  { key: "invoiceNumber", label: "適格請求書発行事業者 登録番号" },
  { key: "business", label: "事業内容", wide: true },
  { key: "area", label: "対応エリア", wide: true },
  { key: "hours", label: "営業時間" },
  { key: "holidays", label: "定休日" },
];

export default async function CompanyPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const me = await requireStaff("/company");
  const repo = getRepository();
  const [c, staff] = await Promise.all([repo.getCompany(), repo.listStaff()]);
  const editing = sp.edit === "1" && canEditCompany(me);
  const pending = ITEMS.filter((i) => !c[i.key] || String(c[i.key]).includes("要確認"));

  return (
    <main>
      {sp.saved && <Notice tone="success">保存しました。</Notice>}
      {sp.error === "name" && <Notice tone="danger">会社名は空にできません。</Notice>}
      <div className="spread">
        <h1>会社情報</h1>
        {canEditCompany(me) && !editing && (
          <Link className="btn" href="/company?edit=1">
            直す
          </Link>
        )}
      </div>
      <p className="muted">
        全システム共通の正本です。正式に確認できた値だけを入れてください（kaero_rule の sources/会社情報/会社情報.md と同じ値）。各システムの会社情報は、それぞれの担当者が合わせます。
      </p>
      {pending.length > 0 && (
        <Notice tone="pending">
          未確認の項目が {pending.length} 件あります：{pending.map((i) => i.label).join("、")}
        </Notice>
      )}

      {editing ? (
        <form action={saveCompany} className="form card">
          {ITEMS.map((i) => (
            <Field key={i.key} label={i.label} name={i.key} defaultValue={String(c[i.key] ?? "")} required={i.key === "name"} wide={i.wide} />
          ))}
          <div className="form-actions">
            <SubmitButton>保存する</SubmitButton>
            <Link className="btn" href="/company">
              やめる
            </Link>
          </div>
        </form>
      ) : (
        <div className="card">
          <dl className="dl">
            {ITEMS.map((i) => {
              const v = String(c[i.key] ?? "");
              return (
                <div key={i.key} style={{ display: "contents" }}>
                  <dt>{i.label}</dt>
                  <dd>{!v || v.includes("要確認") ? <Badge tone="pending">【要確認】</Badge> : v}</dd>
                </div>
              );
            })}
            <dt>最終更新</dt>
            <dd>
              {formatDateTime(c.updatedAt)} {c.updatedBy && `（${staffName(staff, c.updatedBy)}）`}
            </dd>
          </dl>
        </div>
      )}
    </main>
  );
}
