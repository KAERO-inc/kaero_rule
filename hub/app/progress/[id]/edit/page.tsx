import { notFound } from "next/navigation";
import { ProgressForm } from "@/components/ProgressForm";
import { APPS } from "@/lib/apps";
import { requireStaff } from "@/lib/auth";
import { getRepository } from "@/lib/repo";

export default async function EditProgressPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await requireStaff(`/progress/${id}/edit`);
  const repo = getRepository();
  const [p, staff] = await Promise.all([repo.getProgress(id), repo.listStaff()]);
  if (!p) notFound();
  return (
    <main>
      <h1>{p.id} を直す</h1>
      <ProgressForm
        initial={p}
        staff={staff.filter((s) => s.active || s.id === p.staffId).map((s) => ({ id: s.id, name: s.name }))}
        apps={APPS.map((a) => ({ key: a.key, name: a.name }))}
      />
    </main>
  );
}
