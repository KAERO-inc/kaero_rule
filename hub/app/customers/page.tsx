import Link from "next/link";
import { Badge } from "@/components/Badge";
import { requireStaff } from "@/lib/auth";
import { canExport } from "@/lib/permissions";
import { formatDate, formatPhone } from "@/lib/format";
import { customerKana, customerName, staffName } from "@/lib/names";
import { normalizeKana, normalizePhone, wardOf, WARDS } from "@/lib/normalize";
import { getRepository } from "@/lib/repo";

export default async function CustomersPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const me = await requireStaff("/customers");
  const repo = getRepository();
  const [customers, staff] = await Promise.all([repo.listCustomers(), repo.listStaff()]);
  const q = (sp.q ?? "").trim();
  const qKana = normalizeKana(q);
  const qPhone = normalizePhone(q);
  const list = customers
    .filter((c) => (sp.merged === "1" ? true : !c.mergedInto))
    .filter((c) => !sp.ward || wardOf(c.city) === sp.ward)
    .filter((c) => !sp.staff || c.staffId === sp.staff)
    .filter((c) => !sp.rank || c.rank === sp.rank)
    .filter((c) => {
      if (!q) return true;
      const hay = `${c.id} ${customerName(c)} ${c.email} ${c.city}${c.street} ${c.source}`.toLowerCase();
      return (
        hay.includes(q.toLowerCase()) ||
        (qKana.length > 0 && normalizeKana(customerKana(c)).includes(qKana)) ||
        (qPhone.length >= 4 && c.phone.includes(qPhone))
      );
    })
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

  return (
    <main>
      <div className="spread">
        <h1>顧客</h1>
        <div className="row">
          {canExport(me) && (
            <a className="btn" href="/customers/export">
              CSVで書き出す
            </a>
          )}
          <Link className="btn btn-primary" href="/customers/new">
            顧客を登録する
          </Link>
        </div>
      </div>
      <form className="filters" method="get">
        <div className="field">
          <label htmlFor="q">さがす</label>
          <input id="q" type="search" name="q" defaultValue={q} placeholder="名前・カナ・電話・メール・ID" />
        </div>
        <div className="field">
          <label htmlFor="ward">区</label>
          <select id="ward" name="ward" defaultValue={sp.ward ?? ""}>
            <option value="">すべて</option>
            {[...WARDS, "その他"].map((w) => (
              <option key={w}>{w}</option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="staff">担当</label>
          <select id="staff" name="staff" defaultValue={sp.staff ?? ""}>
            <option value="">すべて</option>
            {staff.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="rank">ランク</label>
          <select id="rank" name="rank" defaultValue={sp.rank ?? ""}>
            <option value="">すべて</option>
            <option>A</option>
            <option>B</option>
            <option>C</option>
          </select>
        </div>
        <label className="row muted">
          <input type="checkbox" name="merged" value="1" defaultChecked={sp.merged === "1"} />
          統合済みも出す
        </label>
        <button className="btn" type="submit">
          絞り込む
        </button>
      </form>
      <p className="muted">{list.length}件</p>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>名前</th>
              <th>電話</th>
              <th>区</th>
              <th>担当</th>
              <th>ランク</th>
              <th className="num">更新日</th>
            </tr>
          </thead>
          <tbody>
            {list.map((c) => (
              <tr key={c.id}>
                <td className="nowrap">
                  <Link href={`/customers/${c.id}`}>{c.id}</Link>
                </td>
                <td>
                  {customerName(c)} {c.kind === "法人" && <Badge tone="neutral">法人</Badge>}{" "}
                  {c.mergedInto && <Badge tone="neutral">統合済み → {c.mergedInto}</Badge>}
                </td>
                <td className="nowrap">{formatPhone(c.phone)}</td>
                <td className="nowrap">{wardOf(c.city)}</td>
                <td className="nowrap">{staffName(staff, c.staffId)}</td>
                <td>{c.rank}</td>
                <td className="num">{formatDate(c.updatedAt)}</td>
              </tr>
            ))}
            {list.length === 0 && (
              <tr>
                <td colSpan={7} className="muted">
                  見つかりませんでした。
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </main>
  );
}
