import Link from "next/link";
import { Badge } from "@/components/Badge";
import { Notice } from "@/components/Notice";
import { StaffForm } from "@/components/StaffForm";
import { APPS } from "@/lib/apps";
import { requireRole } from "@/lib/auth";
import { ROLE_LABEL } from "@/lib/permissions";
import { getRepository } from "@/lib/repo";

export default async function StaffPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  await requireRole("admin", "/staff");
  const staff = await getRepository().listStaff();
  return (
    <main>
      {sp.saved && <Notice tone="success">{sp.saved} を保存しました。</Notice>}
      {sp.error && <Notice tone="danger">{sp.error}</Notice>}
      <h1>社員名簿</h1>
      <p className="muted">
        ハブにログインできるのは、会社のGoogleアカウントで、ここに「在籍中」として登録された人だけです。退職した人は「在籍中」をはずしてください（名簿からは消しません）。
      </p>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>氏名</th>
              <th>メール</th>
              <th>役割</th>
              <th>使ってよいシステム</th>
              <th>状態</th>
            </tr>
          </thead>
          <tbody>
            {staff.map((s) => {
              const apps = s.apps as string[];
              return (
                <tr key={s.id}>
                  <td className="nowrap">
                    <Link href={`/staff/${s.id}`}>{s.id}</Link>
                  </td>
                  <td className="nowrap">
                    {s.name} {s.realEstateAgentNumber && <Badge tone="secondary">宅建士</Badge>}
                  </td>
                  <td>{s.email}</td>
                  <td className="nowrap">{ROLE_LABEL[s.role]}</td>
                  <td>
                    {s.role === "admin" || apps.includes("*")
                      ? "すべて"
                      : apps.map((k) => APPS.find((a) => a.key === k)?.name ?? k).join("、") || "なし"}
                  </td>
                  <td>{s.active ? <Badge tone="success">在籍中</Badge> : <Badge tone="neutral">無効</Badge>}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <h2>社員を登録する</h2>
      <StaffForm />
    </main>
  );
}
