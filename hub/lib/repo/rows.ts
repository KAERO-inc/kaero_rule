// 画面の形（camelCase）⇔ 表の列（snake_case）の変換
import type { AuditLog, Company, Customer, ExternalRef, Owner, Progress, ProgressEvent, Staff } from "../types";

type Row = Record<string, unknown>;
const s = (v: unknown): string => (v === null || v === undefined ? "" : String(v));
const n = (v: string | undefined): string | null => (v === undefined || v === "" ? null : v);

export function staffFromRow(r: Row): Staff {
  return {
    id: s(r.id),
    name: s(r.name),
    nameKana: s(r.name_kana),
    email: s(r.email),
    role: (s(r.role) || "staff") as Staff["role"],
    apps: (Array.isArray(r.apps) ? r.apps : []) as Staff["apps"],
    realEstateAgentNumber: s(r.real_estate_agent_number),
    active: r.active !== false,
    sortOrder: Number(r.sort_order ?? 0),
    createdAt: s(r.created_at),
    updatedAt: s(r.updated_at),
  };
}

export function staffToRow(p: Partial<Staff>): Row {
  const r: Row = {};
  if (p.name !== undefined) r.name = p.name;
  if (p.nameKana !== undefined) r.name_kana = n(p.nameKana);
  if (p.email !== undefined) r.email = n(p.email);
  if (p.role !== undefined) r.role = p.role;
  if (p.apps !== undefined) r.apps = p.apps;
  if (p.realEstateAgentNumber !== undefined) r.real_estate_agent_number = n(p.realEstateAgentNumber);
  if (p.active !== undefined) r.active = p.active;
  if (p.sortOrder !== undefined) r.sort_order = p.sortOrder;
  return r;
}

export function companyFromRow(r: Row): Company {
  return {
    name: s(r.name),
    nameKana: s(r.name_kana),
    representative: s(r.representative),
    postalCode: s(r.postal_code),
    address: s(r.address),
    tel: s(r.tel),
    fax: s(r.fax),
    email: s(r.email),
    website: s(r.website),
    license: s(r.license),
    managementRegistration: s(r.management_registration),
    association: s(r.association),
    invoiceNumber: s(r.invoice_number),
    business: s(r.business),
    area: s(r.area),
    hours: s(r.hours),
    holidays: s(r.holidays),
    updatedAt: s(r.updated_at),
    updatedBy: s(r.updated_by),
  };
}

export function companyToRow(c: Omit<Company, "updatedAt">): Row {
  return {
    id: 1,
    name: c.name,
    name_kana: c.nameKana,
    representative: c.representative,
    postal_code: c.postalCode,
    address: c.address,
    tel: c.tel,
    fax: c.fax,
    email: c.email,
    website: c.website,
    license: c.license,
    management_registration: c.managementRegistration,
    association: c.association,
    invoice_number: c.invoiceNumber,
    business: c.business,
    area: c.area,
    hours: c.hours,
    holidays: c.holidays,
    updated_by: c.updatedBy,
    updated_at: new Date().toISOString(),
  };
}

export function customerFromRow(r: Row): Customer {
  return {
    id: s(r.id),
    kind: (s(r.kind) || "個人") as Customer["kind"],
    lastName: s(r.last_name),
    firstName: s(r.first_name),
    lastNameKana: s(r.last_name_kana),
    firstNameKana: s(r.first_name_kana),
    companyName: s(r.company_name),
    companyNameKana: s(r.company_name_kana),
    contactName: s(r.contact_name),
    phone: s(r.phone),
    email: s(r.email),
    postalCode: s(r.postal_code),
    prefecture: s(r.prefecture),
    city: s(r.city),
    street: s(r.street),
    building: s(r.building),
    staffId: s(r.staff_id),
    source: s(r.source),
    rank: s(r.rank) as Customer["rank"],
    note: s(r.note),
    mergedInto: s(r.merged_into),
    createdAt: s(r.created_at),
    updatedAt: s(r.updated_at),
    createdBy: s(r.created_by),
    updatedBy: s(r.updated_by),
  };
}

export function customerToRow(p: Partial<Customer>): Row {
  const map: [keyof Customer, string][] = [
    ["kind", "kind"], ["lastName", "last_name"], ["firstName", "first_name"], ["lastNameKana", "last_name_kana"],
    ["firstNameKana", "first_name_kana"], ["companyName", "company_name"], ["companyNameKana", "company_name_kana"],
    ["contactName", "contact_name"], ["phone", "phone"], ["email", "email"], ["postalCode", "postal_code"],
    ["prefecture", "prefecture"], ["city", "city"], ["street", "street"], ["building", "building"],
    ["staffId", "staff_id"], ["source", "source"], ["rank", "rank"], ["note", "note"], ["mergedInto", "merged_into"],
    ["createdBy", "created_by"], ["updatedBy", "updated_by"],
  ];
  const r: Row = {};
  for (const [k, col] of map) if (p[k] !== undefined) r[col] = k === "kind" ? p[k] : n(p[k] as string);
  // 入居者名簿と同じ決まり：個人は姓・名、法人は会社名が必須（空文字で保存）
  if (p.kind === "個人") { r.last_name = p.lastName ?? ""; r.first_name = p.firstName ?? ""; }
  if (p.kind === "法人") r.company_name = p.companyName ?? "";
  return r;
}

export function ownerFromRow(r: Row): Owner {
  return {
    id: s(r.id),
    kind: (s(r.kind) || "個人") as Owner["kind"],
    name: s(r.name),
    nameKana: s(r.name_kana),
    phone: s(r.phone),
    email: s(r.email),
    postalCode: s(r.postal_code),
    prefecture: s(r.prefecture),
    city: s(r.city),
    street: s(r.street),
    building: s(r.building),
    staffId: s(r.staff_id),
    note: s(r.note),
    mergedInto: s(r.merged_into),
    createdAt: s(r.created_at),
    updatedAt: s(r.updated_at),
    createdBy: s(r.created_by),
    updatedBy: s(r.updated_by),
  };
}

export function ownerToRow(p: Partial<Owner>): Row {
  const map: [keyof Owner, string][] = [
    ["kind", "kind"], ["name", "name"], ["nameKana", "name_kana"], ["phone", "phone"], ["email", "email"],
    ["postalCode", "postal_code"], ["prefecture", "prefecture"], ["city", "city"], ["street", "street"],
    ["building", "building"], ["staffId", "staff_id"], ["note", "note"], ["mergedInto", "merged_into"],
    ["createdBy", "created_by"], ["updatedBy", "updated_by"],
  ];
  const r: Row = {};
  for (const [k, col] of map) if (p[k] !== undefined) r[col] = k === "kind" || k === "name" ? p[k] : n(p[k] as string);
  return r;
}

export function refFromRow(r: Row): ExternalRef {
  return {
    id: s(r.id),
    kind: s(r.kind) as ExternalRef["kind"],
    masterId: s(r.master_id),
    system: s(r.system) as ExternalRef["system"],
    externalId: s(r.external_id),
    note: s(r.note),
    createdAt: s(r.created_at),
    createdBy: s(r.created_by),
  };
}

export function progressFromRow(r: Row): Progress {
  return {
    id: s(r.id),
    kind: s(r.kind) as Progress["kind"],
    title: s(r.title),
    stage: s(r.stage),
    customerId: s(r.customer_id),
    ownerId: s(r.owner_id),
    system: s(r.system) as Progress["system"],
    externalId: s(r.external_id),
    staffId: s(r.staff_id),
    dueDate: s(r.due_date).slice(0, 10),
    note: s(r.note),
    closed: r.closed === true,
    createdAt: s(r.created_at),
    updatedAt: s(r.updated_at),
    createdBy: s(r.created_by),
    updatedBy: s(r.updated_by),
  };
}

export function progressToRow(p: Partial<Progress>): Row {
  const map: [keyof Progress, string][] = [
    ["kind", "kind"], ["title", "title"], ["stage", "stage"], ["customerId", "customer_id"], ["ownerId", "owner_id"],
    ["system", "system"], ["externalId", "external_id"], ["staffId", "staff_id"], ["dueDate", "due_date"],
    ["note", "note"], ["createdBy", "created_by"], ["updatedBy", "updated_by"],
  ];
  const r: Row = {};
  for (const [k, col] of map) {
    if (p[k] === undefined) continue;
    r[col] = k === "kind" || k === "title" || k === "stage" ? p[k] : n(p[k] as string);
  }
  if (p.closed !== undefined) r.closed = p.closed;
  return r;
}

export function eventFromRow(r: Row): ProgressEvent {
  return {
    id: s(r.id),
    progressId: s(r.progress_id),
    fromStage: s(r.from_stage),
    toStage: s(r.to_stage),
    note: s(r.note),
    at: s(r.at),
    byStaffId: s(r.by_staff_id),
  };
}

export function auditFromRow(r: Row): AuditLog {
  return {
    id: s(r.id),
    at: s(r.at),
    actorStaffId: s(r.actor_staff_id),
    actorEmail: s(r.actor_email),
    action: s(r.action),
    targetKind: s(r.target_kind),
    targetId: s(r.target_id),
    detail: s(r.detail),
  };
}
