import Link from "next/link";
import { Badge } from "@/components/Badge";
import { requireStaff } from "@/lib/auth";
import { formatDate, formatPhone } from "@/lib/format";
import { staffName } from "@/lib/names";
import { normalizeKana, wardOf } from "@/lib/normalize";
import { getRepository } from "@/lib/repo";

export default async function OwnersPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  await requireStaff("/owners");
  const repo = getRepository();
  const [owners, staff] = await Promise.all([repo.listOwners(), repo.listStaff()]);
  const q = (sp.q ?? "").trim();
  const list = owners
    .filter((o) => sp.merged === "1" || !o.mergedInto)
    .filter((o) => !q || `${o.id} ${o.name} ${o.phone} ${o.email}`.toLowerCase().includes(q.toLowerCase()) || normalizeKana(o.nameKana).includes(normalizeKana(q)))
    .sort((a, b) => a.id.localeCompare(b.id));
  return (
    <main>
      <div className="spread">
        <h1>オーナー</h1>
        <Link className="btn btn-primary" href="/owners/new">
          オーナーを登録する
        </Link>
      </div>
      <form className="filters" method="get">
        <div className="field">
          <label htmlFor="q">さがす</label>
          <input id="q" type="search" name="q" defaultValue={q} placeholder="名前・カナ・電話・ID" />
        </div>
        <label className="row muted">
          <input type="checkbox" name="merged" value="1" defaultChecked={sp.merged === "1"} />
          統合済みも出す
        </label>
        <button className="btn" type="submit">
          絞り込む
        </button>
      </form>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>名前</th>
              <th>電話</th>
              <th>区</th>
              <th>担当</th>
              <th className="num">更新日</th>
            </tr>
          </thead>
          <tbody>
            {list.map((o) => (
              <tr key={o.id}>
                <td className="nowrap">
                  <Link href={`/owners/${o.id}`}>{o.id}</Link>
                </td>
                <td>
                  {o.name} {o.kind === "法人" && <Badge tone="neutral">法人</Badge>} {o.mergedInto && <Badge tone="neutral">統合済み</Badge>}
                </td>
                <td className="nowrap">{formatPhone(o.phone)}</td>
                <td className="nowrap">{wardOf(o.city)}</td>
                <td className="nowrap">{staffName(staff, o.staffId)}</td>
                <td className="num">{formatDate(o.updatedAt)}</td>
              </tr>
            ))}
            {list.length === 0 && (
              <tr>
                <td colSpan={6} className="muted">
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
