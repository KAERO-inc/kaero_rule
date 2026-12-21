import { requireRole } from "@/lib/auth";
import { formatDateTime } from "@/lib/format";
import { staffName } from "@/lib/names";
import { getRepository } from "@/lib/repo";

export default async function AuditPage() {
  await requireRole("manager", "/audit");
  const repo = getRepository();
  const [logs, staff] = await Promise.all([repo.listAudit(300), repo.listStaff()]);
  return (
    <main>
      <h1>操作の記録</h1>
      <p className="muted">ログイン・各システムを開いた・顧客や社員名簿の変更などを、新しい順に300件まで表示します。記録は直したり消したりできません。</p>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>日時</th>
              <th>した人</th>
              <th>操作</th>
              <th>対象</th>
              <th>くわしく</th>
            </tr>
          </thead>
          <tbody>
            {logs.map((l) => (
              <tr key={l.id}>
                <td className="nowrap">{formatDateTime(l.at)}</td>
                <td className="nowrap">{staffName(staff, l.actorStaffId) || l.actorEmail}</td>
                <td className="nowrap">{l.action}</td>
                <td className="nowrap">{l.targetId}</td>
                <td>{l.detail}</td>
              </tr>
            ))}
            {logs.length === 0 && (
              <tr>
                <td colSpan={5} className="muted">
                  まだ記録がありません。
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </main>
  );
}
