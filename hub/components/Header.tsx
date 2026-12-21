import Link from "next/link";
import { canManageStaff, canViewAudit, ROLE_LABEL } from "@/lib/permissions";
import type { Staff } from "@/lib/types";
import { Nav } from "./Nav";

export function Header({ staff }: { staff: Staff }) {
  const items = [
    { href: "/", label: "ポータル" },
    { href: "/progress", label: "進捗" },
    { href: "/customers", label: "顧客" },
    { href: "/owners", label: "オーナー" },
    { href: "/company", label: "会社情報" },
    ...(canManageStaff(staff) ? [{ href: "/staff", label: "社員名簿" }] : []),
    ...(canViewAudit(staff) ? [{ href: "/audit", label: "操作の記録" }] : []),
  ];
  return (
    <header className="header">
      <div className="header-inner">
        <Link href="/" className="brand">
          KAERO<small>ハブ</small>
        </Link>
        <Nav items={items} />
        <div className="me">
          <span>
            {staff.name}（{ROLE_LABEL[staff.role]}）
          </span>
          <form action="/auth/signout" method="post">
            <button type="submit">ログアウト</button>
          </form>
        </div>
      </div>
    </header>
  );
}
