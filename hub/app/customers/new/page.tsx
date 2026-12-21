import { CustomerForm } from "@/components/CustomerForm";
import { requireStaff } from "@/lib/auth";
import { getRepository } from "@/lib/repo";

export default async function NewCustomerPage() {
  await requireStaff("/customers/new");
  const staff = (await getRepository().listStaff()).filter((s) => s.active);
  return (
    <main>
      <h1>顧客を登録する</h1>
      <p className="muted">登録の前に、電話・メール・氏名カナと住所で似た顧客がいないかを自動で確かめます。</p>
      <CustomerForm staff={staff.map((s) => ({ id: s.id, name: s.name }))} />
    </main>
  );
}
