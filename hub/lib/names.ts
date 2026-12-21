import type { Customer, Owner, Staff } from "./types";

export function customerName(c: Pick<Customer, "kind" | "lastName" | "firstName" | "companyName">): string {
  return c.kind === "法人" ? c.companyName : `${c.lastName} ${c.firstName}`.trim();
}

export function customerKana(c: Pick<Customer, "kind" | "lastNameKana" | "firstNameKana" | "companyNameKana">): string {
  return c.kind === "法人" ? c.companyNameKana : `${c.lastNameKana}${c.firstNameKana}`;
}

export function address(p: Pick<Customer | Owner, "prefecture" | "city" | "street" | "building">): string {
  return [p.prefecture, p.city, p.street, p.building].filter(Boolean).join(" ").replace(/^(\S+) (\S+)/, "$1$2");
}

export function staffName(list: Staff[], id: string): string {
  if (!id) return "";
  return list.find((s) => s.id === id)?.name ?? id;
}
