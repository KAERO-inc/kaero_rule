import Link from "next/link";
import { Badge } from "@/components/Badge";
import { appName } from "@/lib/apps";
import { requireStaff } from "@/lib/auth";
import { formatDate, todayJst } from "@/lib/format";
import { customerName, staffName } from "@/lib/names";
import { PROGRESS_KINDS, dueState, stagesOf } from "@/lib/progress";
import { getRepository } from "@/lib/repo";
import type { ProgressKind } from "@/lib/types";

export default async function ProgressBoard({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const me = await requireStaff("/progress");
  const repo = getRepository();
  const [all, staff, customers, owners] = await Promise.all([repo.listProgress(), repo.listStaff(), repo.listCustomers(), repo.listOwners()]);
  const kind: ProgressKind = (PROGRESS_KINDS as string[]).includes(sp.kind ?? "") ? (sp.kind as ProgressKind) : "売買";
  const today = todayJst();
  const staffFilter = sp.staff === "me" ? me.id : sp.staff ?? "";
  const items = all
    .filter((p) => (sp.closed === "1" ? p.closed : !p.closed))
    .filter((p) => (sp.due || sp.staff ? true : p.kind === kind))
    .filter((p) => !staffFilter || p.staffId === staffFilter)
    .filter((p) => sp.due !== "overdue" || dueState(p.dueDate, today) === "期限切れ");
  const flat = !!(sp.due || sp.staff || sp.closed === "1");
  const who = (p: (typeof items)[number]) => {
    const c = customers.find((x) => x.id === p.customerId);
    if (c) return customerName(c);
    return owners.find((o) => o.id === p.ownerId)?.name ?? "";
  };
  const qs = (k: ProgressKind) => `/progress?kind=${encodeURIComponent(k)}`;

  return (
    <main>
      <div className="spread">
        <h1>進捗ボード</h1>
        <Link className="btn btn-primary" href={`/progress/new?kind=${encodeURIComponent(kind)}`}>
          進捗を登録する
        </Link>
      </div>
      <nav className="tabs" aria-label="種類">
        {PROGRESS_KINDS.map((k) => (
          <Link key={k} href={qs(k)} aria-current={!flat && k === kind ? "page" : undefined}>
            {k}（{all.filter((p) => !p.closed && p.kind === k).length}）
          </Link>
        ))}
        <Link href="/progress?staff=me" aria-current={sp.staff === "me" ? "page" : undefined}>
          自分の担当
        </Link>
        <Link href="/progress?due=overdue" aria-current={sp.due === "overdue" ? "page" : undefined}>
          期限切れ
        </Link>
        <Link href="/progress?closed=1" aria-current={sp.closed === "1" ? "page" : undefined}>
          完了したもの
        </Link>
      </nav>

      {flat ? (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>件名</th>
                <th>種類</th>
                <th>段階</th>
                <th>相手</th>
                <th>担当</th>
                <th className="num">期限</th>
              </tr>
            </thead>
            <tbody>
              {items.map((p) => {
                const st = dueState(p.dueDate, today);
                return (
                  <tr key={p.id}>
                    <td>
                      <Link href={`/progress/${p.id}`}>{p.title}</Link>
                    </td>
                    <td className="nowrap">{p.kind}</td>
                    <td className="nowrap">{p.stage}</td>
                    <td>{who(p)}</td>
                    <td className="nowrap">{staffName(staff, p.staffId)}</td>
                    <td className="num">
                      {formatDate(p.dueDate)} {!p.closed && st && <Badge tone={st === "期限切れ" ? "danger" : "warning"}>{st}</Badge>}
                    </td>
                  </tr>
                );
              })}
              {items.length === 0 && (
                <tr>
                  <td colSpan={6} className="muted">
                    ありません。
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="board">
          {stagesOf(kind).map((stage) => {
            const cards = items.filter((p) => p.stage === stage);
            return (
              <section key={stage} className="column" aria-label={stage}>
                <h3>
                  <span>{stage}</span>
                  <span className="muted">{cards.length}</span>
                </h3>
                {cards.map((p) => {
                  const st = dueState(p.dueDate, today);
                  return (
                    <Link key={p.id} className="pcard" href={`/progress/${p.id}`}>
                      <strong>{p.title}</strong>
                      <span className="muted">
                        {who(p) && `${who(p)}／`}
                        {staffName(staff, p.staffId) || "担当なし"}
                      </span>
                      <div className="row" style={{ marginTop: 4 }}>
                        {p.system && <Badge tone="neutral">{appName(p.system)}</Badge>}
                        {p.dueDate && <span className="muted">期限 {formatDate(p.dueDate)}</span>}
                        {st && <Badge tone={st === "期限切れ" ? "danger" : "warning"}>{st}</Badge>}
                      </div>
                    </Link>
                  );
                })}
              </section>
            );
          })}
        </div>
      )}
    </main>
  );
}
