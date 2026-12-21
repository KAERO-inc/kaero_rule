import { notFound } from "next/navigation";
import { Notice } from "@/components/Notice";
import { StaffForm } from "@/components/StaffForm";
import { requireRole } from "@/lib/auth";
import { getRepository } from "@/lib/repo";

export default async function StaffEditPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const { id } = await params;
  const sp = await searchParams;
  const me = await requireRole("admin", `/staff/${id}`);
  const s = await getRepository().getStaff(id);
  if (!s) notFound();
  return (
    <main>
      {sp.error && <Notice tone="danger">{sp.error}</Notice>}
      <h1>
        {s.name} <span className="muted">{s.id}</span>
      </h1>
      <StaffForm initial={s} isSelf={s.id === me.id} />
    </main>
  );
}
