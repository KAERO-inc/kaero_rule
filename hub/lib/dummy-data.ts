// 研修用のダミーデータ。実在の人・会社・電話番号・メールではありません（ルールブック 1-2）。
// 社員の名前は研修の担当者名だけを使い、メールは example.com（実在しない見本のドメイン）。
import type { Company, Customer, ExternalRef, Owner, Progress, Staff } from "./types";

const T = "2026-12-01T00:00:00.000Z";

export const DUMMY_STAFF: Staff[] = [
  { id: "ST-001", name: "長田", nameKana: "オサダ", email: "osada@example.com", role: "admin", apps: ["*"], realEstateAgentNumber: "", active: true, sortOrder: 1, createdAt: T, updatedAt: T },
  { id: "ST-002", name: "手代木", nameKana: "テシロギ", email: "teshirogi@example.com", role: "staff", apps: ["kokyaku", "tsuikyaku", "zumen", "shuueki"], realEstateAgentNumber: "", active: true, sortOrder: 2, createdAt: T, updatedAt: T },
  { id: "ST-003", name: "宮川", nameKana: "ミヤガワ", email: "miyagawa@example.com", role: "staff", apps: ["nyukyosha", "chinryo"], realEstateAgentNumber: "", active: true, sortOrder: 3, createdAt: T, updatedAt: T },
  { id: "ST-004", name: "ほずみ", nameKana: "ホズミ", email: "hozumi@example.com", role: "staff", apps: ["chinryo", "nyukyosha"], realEstateAgentNumber: "", active: true, sortOrder: 4, createdAt: T, updatedAt: T },
  { id: "ST-005", name: "見本 退職者", nameKana: "ミホン タイショクシャ", email: "former@example.com", role: "staff", apps: [], realEstateAgentNumber: "", active: false, sortOrder: 9, createdAt: T, updatedAt: T },
];

/** 会社情報：sources/会社情報/会社情報.md の正式な値（2026-12-21 確認）。未確認は【要確認】 */
export const DUMMY_COMPANY: Company = {
  name: "株式会社KAERO",
  nameKana: "カブシキガイシャカエロ",
  representative: "長田 憲児",
  postalCode: "",
  address: "神奈川県川崎市幸区大宮町14-5 尊昌ビル6F",
  tel: "044-589-5708",
  fax: "",
  email: "",
  website: "https://kaero-08.com/",
  license: "神奈川県知事(1)第31916号",
  managementRegistration: "【要確認】",
  association: "【要確認】",
  invoiceNumber: "【要確認】",
  business: "不動産：売買仲介・買取再販・賃貸・管理",
  area: "川崎区、幸区、中原区、鶴見区、神奈川区、西区、中区",
  hours: "【要確認】",
  holidays: "【要確認】",
  updatedAt: T,
  updatedBy: "",
};

function cu(n: number, p: Partial<Customer>): Customer {
  return {
    id: `CU-${String(n).padStart(6, "0")}`,
    kind: "個人",
    lastName: "",
    firstName: "",
    lastNameKana: "",
    firstNameKana: "",
    companyName: "",
    companyNameKana: "",
    contactName: "",
    phone: "",
    email: "",
    postalCode: "",
    prefecture: "神奈川県",
    city: "",
    street: "",
    building: "",
    staffId: "ST-001",
    source: "",
    rank: "",
    note: "",
    mergedInto: "",
    createdAt: T,
    updatedAt: T,
    createdBy: "ST-001",
    updatedBy: "ST-001",
    ...p,
  };
}

export const DUMMY_CUSTOMERS: Customer[] = [
  cu(1, { lastName: "見本", firstName: "一郎", lastNameKana: "ミホン", firstNameKana: "イチロウ", phone: "09000000001", email: "ichiro@example.com", city: "川崎市幸区", street: "見本町1-2-3", source: "ホームページ", rank: "A" }),
  cu(2, { lastName: "試験", firstName: "花子", lastNameKana: "シケン", firstNameKana: "ハナコ", phone: "09000000002", email: "hanako@example.com", city: "川崎市中原区", street: "見本町4-5", staffId: "ST-002", source: "査定サイト", rank: "B" }),
  cu(3, { kind: "法人", companyName: "見本商事株式会社", companyNameKana: "ミホンショウジ", contactName: "仮名 次郎", phone: "0440000003", email: "info@example.co.jp", city: "横浜市西区", street: "見本町6-7", source: "紹介", rank: "A" }),
  cu(4, { lastName: "例題", firstName: "三郎", lastNameKana: "レイダイ", firstNameKana: "サブロウ", phone: "09000000004", city: "横浜市鶴見区", street: "見本町8-9", staffId: "ST-003", source: "入居者" }),
  cu(5, { lastName: "仮", firstName: "四季", lastNameKana: "カリ", firstNameKana: "シキ", phone: "09000000005", email: "shiki@example.com", city: "川崎市川崎区", street: "見本町10", staffId: "ST-004", source: "入居者" }),
];

export const DUMMY_OWNERS: Owner[] = [
  { id: "OW-000001", kind: "個人", name: "見本 地主", nameKana: "ミホン ジヌシ", phone: "09000000011", email: "", postalCode: "", prefecture: "神奈川県", city: "川崎市幸区", street: "見本町20", building: "", staffId: "ST-003", note: "", mergedInto: "", createdAt: T, updatedAt: T, createdBy: "ST-001", updatedBy: "ST-001" },
  { id: "OW-000002", kind: "法人", name: "見本不動産管理合同会社", nameKana: "ミホンフドウサンカンリ", phone: "0450000012", email: "owner@example.co.jp", postalCode: "", prefecture: "神奈川県", city: "横浜市中区", street: "見本町21", building: "", staffId: "ST-003", note: "", mergedInto: "", createdAt: T, updatedAt: T, createdBy: "ST-001", updatedBy: "ST-001" },
];

export const DUMMY_REFS: ExternalRef[] = [
  { id: "RF-1", kind: "customer", masterId: "CU-000001", system: "kokyaku", externalId: "cu01", note: "顧客管理のダミー", createdAt: T, createdBy: "ST-001" },
  { id: "RF-2", kind: "customer", masterId: "CU-000002", system: "tsuikyaku", externalId: "c1", note: "追客のダミー", createdAt: T, createdBy: "ST-002" },
  { id: "RF-3", kind: "customer", masterId: "CU-000004", system: "nyukyosha", externalId: "cu-t001", note: "入居者名簿のダミー", createdAt: T, createdBy: "ST-003" },
  { id: "RF-4", kind: "contract", masterId: "CU-000005", system: "chinryo", externalId: "c001", note: "入金管理の契約", createdAt: T, createdBy: "ST-004" },
];

function pg(n: number, p: Partial<Progress>): Progress {
  return {
    id: `PG-${String(n).padStart(6, "0")}`,
    kind: "売買",
    title: "",
    stage: "反響・相談",
    customerId: "",
    ownerId: "",
    system: "",
    externalId: "",
    staffId: "ST-001",
    dueDate: "",
    note: "",
    closed: false,
    createdAt: T,
    updatedAt: T,
    createdBy: "ST-001",
    updatedBy: "ST-001",
    ...p,
  };
}

export const DUMMY_PROGRESS: Progress[] = [
  pg(1, { title: "見本一郎様 マンション売却", stage: "媒介契約", customerId: "CU-000001", system: "kokyaku", externalId: "dl01", dueDate: "2026-12-25" }),
  pg(2, { title: "試験花子様 戸建の査定", stage: "査定・提案", customerId: "CU-000002", system: "tsuikyaku", externalId: "c1", staffId: "ST-002", dueDate: "2026-12-18" }),
  pg(3, { title: "見本商事 事業用地の購入", stage: "申込・条件調整", customerId: "CU-000003", system: "kokyaku" }),
  pg(4, { kind: "賃貸", title: "見本ハイツ101 更新", stage: "契約手続き", customerId: "CU-000004", system: "nyukyosha", externalId: "t001", staffId: "ST-003", dueDate: "2027-01-10" }),
  pg(5, { kind: "管理", title: "見本ハイツ 共用部の修繕", stage: "オーナー確認", ownerId: "OW-000001", staffId: "ST-003" }),
];
