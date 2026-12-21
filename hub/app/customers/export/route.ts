import { NextResponse } from "next/server";
import { audit } from "@/lib/audit";
import { getLogin } from "@/lib/auth";
import { customersCsv } from "@/lib/csv";
import { todayJst } from "@/lib/format";
import { canExport } from "@/lib/permissions";
import { getRepository } from "@/lib/repo";

/** 顧客の書き出し（責任者以上。ルールブック 10-5）。書き出したことは記録に残す */
export async function GET() {
  const { staff: me } = await getLogin();
  if (!me) return new NextResponse("ログインしてください", { status: 401 });
  if (!canExport(me)) return new NextResponse("書き出しは責任者以上ができます", { status: 403 });
  const repo = getRepository();
  const [customers, staff] = await Promise.all([repo.listCustomers(), repo.listStaff()]);
  const list = customers.filter((c) => !c.mergedInto);
  await audit(repo, me, "顧客を書き出し", "customer", "", `${list.length}件（CSV）`);
  const name = `顧客一覧_${todayJst()}.csv`;
  return new NextResponse(customersCsv(list, staff), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="customers_${todayJst()}.csv"; filename*=UTF-8''${encodeURIComponent(name)}`,
      "Cache-Control": "no-store",
    },
  });
}
