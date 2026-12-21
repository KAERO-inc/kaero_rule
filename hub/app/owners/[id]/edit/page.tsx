import { notFound } from "next/navigation";
import { OwnerForm } from "@/components/OwnerForm";
import { requireStaff } from "@/lib/auth";
import { getRepository } from "@/lib/repo";

export default async function EditOwnerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await requireStaff(`/owners/${id}/edit`);
  const repo = getRepository();
  const [o, staff] = await Promise.all([repo.getOwner(id), repo.listStaff()]);
  if (!o) notFound();
  return (
    <main>
      <h1>{o.id} を直す</h1>
      <OwnerForm initial={o} staff={staff.filter((s) => s.active || s.id === o.staffId).map((s) => ({ id: s.id, name: s.name }))} />
    </main>
  );
}
