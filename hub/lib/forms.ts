// 入力フォームの値を読み、形をそろえ、足りないところを確かめる
import { APP_KEYS } from "./apps";
import { clean, normalizeEmail, normalizePhone, normalizePostal } from "./normalize";
import { PROGRESS_KINDS, isValidStage } from "./progress";
import type { NewCustomer, NewOwner, NewProgress, NewStaff } from "./repo/types";
import type { AppKey, Company, ProgressKind, Role } from "./types";

const get = (f: FormData, k: string) => clean(f.get(k));

export type Errors = Record<string, string>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function readCustomer(f: FormData): { value: NewCustomer; errors: Errors } {
  const kind = get(f, "kind") === "法人" ? "法人" : "個人";
  const value: NewCustomer = {
    kind,
    lastName: get(f, "lastName"),
    firstName: get(f, "firstName"),
    lastNameKana: get(f, "lastNameKana"),
    firstNameKana: get(f, "firstNameKana"),
    companyName: get(f, "companyName"),
    companyNameKana: get(f, "companyNameKana"),
    contactName: get(f, "contactName"),
    phone: normalizePhone(get(f, "phone")),
    email: normalizeEmail(get(f, "email")),
    postalCode: normalizePostal(get(f, "postalCode")),
    prefecture: get(f, "prefecture"),
    city: get(f, "city"),
    street: get(f, "street"),
    building: get(f, "building"),
    staffId: get(f, "staffId"),
    source: get(f, "source"),
    rank: (["A", "B", "C"].includes(get(f, "rank")) ? get(f, "rank") : "") as NewCustomer["rank"],
    note: get(f, "note"),
  };
  const errors: Errors = {};
  if (kind === "個人") {
    if (!value.lastName) errors.lastName = "姓を入れてください";
    if (!value.firstName) errors.firstName = "名を入れてください";
  } else if (!value.companyName) errors.companyName = "会社名を入れてください";
  checkContact(value, errors);
  return { value, errors };
}

export function readOwner(f: FormData): { value: NewOwner; errors: Errors } {
  const value: NewOwner = {
    kind: get(f, "kind") === "法人" ? "法人" : "個人",
    name: get(f, "name"),
    nameKana: get(f, "nameKana"),
    phone: normalizePhone(get(f, "phone")),
    email: normalizeEmail(get(f, "email")),
    postalCode: normalizePostal(get(f, "postalCode")),
    prefecture: get(f, "prefecture"),
    city: get(f, "city"),
    street: get(f, "street"),
    building: get(f, "building"),
    staffId: get(f, "staffId"),
    note: get(f, "note"),
  };
  const errors: Errors = {};
  if (!value.name) errors.name = "名前を入れてください";
  checkContact(value, errors);
  return { value, errors };
}

function checkContact(v: { phone: string; email: string; postalCode: string }, errors: Errors) {
  if (v.phone && (v.phone.length < 10 || v.phone.length > 11)) errors.phone = "電話番号は10〜11桁の数字で入れてください";
  if (v.email && !EMAIL_RE.test(v.email)) errors.email = "メールアドレスの形が正しくありません";
  if (v.postalCode && v.postalCode.length !== 7) errors.postalCode = "郵便番号は7桁で入れてください";
}

export function readStaff(f: FormData): { value: NewStaff; errors: Errors } {
  const role = (["admin", "manager", "staff"].includes(get(f, "role")) ? get(f, "role") : "staff") as Role;
  const all = f.get("appsAll") === "on";
  const apps = f.getAll("apps").map(String).filter((k): k is AppKey => (APP_KEYS as string[]).includes(k));
  const value: NewStaff = {
    name: get(f, "name"),
    nameKana: get(f, "nameKana"),
    email: normalizeEmail(get(f, "email")),
    role,
    apps: all ? ["*"] : apps,
    realEstateAgentNumber: get(f, "realEstateAgentNumber"),
    active: f.get("active") === "on",
    sortOrder: Number(get(f, "sortOrder")) || 0,
  };
  const errors: Errors = {};
  if (!value.name) errors.name = "氏名を入れてください";
  if (!value.email) errors.email = "会社のメールアドレスを入れてください";
  else if (!EMAIL_RE.test(value.email)) errors.email = "メールアドレスの形が正しくありません";
  return { value, errors };
}

export function readCompany(f: FormData): Omit<Company, "updatedAt" | "updatedBy"> {
  const keys: (keyof Omit<Company, "updatedAt" | "updatedBy">)[] = [
    "name", "nameKana", "representative", "postalCode", "address", "tel", "fax", "email", "website", "license",
    "managementRegistration", "association", "invoiceNumber", "business", "area", "hours", "holidays",
  ];
  const out = {} as Omit<Company, "updatedAt" | "updatedBy">;
  for (const k of keys) out[k] = get(f, k);
  return out;
}

export function readProgress(f: FormData): { value: NewProgress; errors: Errors } {
  const kind = (PROGRESS_KINDS as string[]).includes(get(f, "kind")) ? (get(f, "kind") as ProgressKind) : "その他";
  const system = get(f, "system");
  const value: NewProgress = {
    kind,
    title: get(f, "title"),
    stage: get(f, "stage"),
    customerId: get(f, "customerId"),
    ownerId: get(f, "ownerId"),
    system: (APP_KEYS as string[]).includes(system) ? (system as AppKey) : "",
    externalId: get(f, "externalId"),
    staffId: get(f, "staffId"),
    dueDate: /^\d{4}-\d{2}-\d{2}$/.test(get(f, "dueDate")) ? get(f, "dueDate") : "",
    note: get(f, "note"),
  };
  const errors: Errors = {};
  if (!value.title) errors.title = "件名を入れてください";
  if (!isValidStage(kind, value.stage)) errors.stage = "段階を選んでください";
  return { value, errors };
}
