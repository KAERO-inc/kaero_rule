import { ProgressForm } from "@/components/ProgressForm";
import { APPS } from "@/lib/apps";
import { requireStaff } from "@/lib/auth";
import { getRepository } from "@/lib/repo";

export default async function NewProgressPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const me = await requireStaff("/progress/new");
  const staff = (await getRepository().listStaff()).filter((s) => s.active);
  return (
    <main>
      <h1>進捗を登録する</h1>
      <p className="muted">各システムの中のデータは変わりません。ハブの進捗ボードにだけ登録します。</p>
      <ProgressForm
        defaults={{ kind: sp.kind ?? "売買", customerId: sp.customerId ?? "", ownerId: sp.ownerId ?? "", staffId: me.id }}
        staff={staff.map((s) => ({ id: s.id, name: s.name }))}
        apps={APPS.map((a) => ({ key: a.key, name: a.name }))}
      />
    </main>
  );
}
