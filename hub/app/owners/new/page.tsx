import { OwnerForm } from "@/components/OwnerForm";
import { requireStaff } from "@/lib/auth";
import { getRepository } from "@/lib/repo";

export default async function NewOwnerPage() {
  await requireStaff("/owners/new");
  const staff = (await getRepository().listStaff()).filter((s) => s.active);
  return (
    <main>
      <h1>オーナーを登録する</h1>
      <OwnerForm staff={staff.map((s) => ({ id: s.id, name: s.name }))} />
    </main>
  );
}
