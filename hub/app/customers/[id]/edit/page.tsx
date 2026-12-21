import { notFound } from "next/navigation";
import { CustomerForm } from "@/components/CustomerForm";
import { requireStaff } from "@/lib/auth";
import { getRepository } from "@/lib/repo";

export default async function EditCustomerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await requireStaff(`/customers/${id}/edit`);
  const repo = getRepository();
  const [c, staff] = await Promise.all([repo.getCustomer(id), repo.listStaff()]);
  if (!c) notFound();
  return (
    <main>
      <h1>{c.id} を直す</h1>
      <CustomerForm initial={c} staff={staff.filter((s) => s.active || s.id === c.staffId).map((s) => ({ id: s.id, name: s.name }))} />
    </main>
  );
}
