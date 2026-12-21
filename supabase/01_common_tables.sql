-- 株式会社KAERO 会社のSupabase：全社共通の表（common_）
-- 設計：docs/マスターシステム/02_構成案.md、rulebook/10_顧客情報の管理ルール.md
-- Supabase の「SQL Editor」で 01 → 02 → 03 → 04 の順に1回だけ実行する。
--
-- ■ 入居者名簿（miyagawa-nyukyosha）との関係
--   顧客・オーナー・社員の表は、入居者名簿の 0001／0006／0008 と同じ列で作り、ハブで使う列を足しています。
--   入居者名簿を会社のSupabaseに移すときは、この3つの表は「作成済み」なので、0001 の該当部分は流さずに進めます
--   （ハブが足した列はすべて空でよい列なので、入居者名簿の動きは変わりません）。
--   物件・部屋・賃貸借契約の表は入居者名簿の SQL で作ります（ハブはまだ作りません）。

begin;

-- ────────────────────────────────────────────────
-- common_staff（社員）：ログインの鍵は email
-- ────────────────────────────────────────────────
create table if not exists common_staff (
  id text primary key default gen_random_uuid()::text,
  name text not null unique,
  email text unique,
  active boolean not null default true,
  sort_order int not null default 0,
  real_estate_agent_number text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table common_staff
  add column if not exists name_kana text,
  add column if not exists role text not null default 'staff',
  add column if not exists apps text[] not null default '{}';
do $$ begin
  alter table common_staff add constraint common_staff_role_check check (role in ('admin', 'manager', 'staff'));
exception when duplicate_object then null; end $$;
do $$ begin
  alter table common_staff add constraint common_staff_email_lower check (email is null or email = lower(email));
exception when duplicate_object then null; end $$;
comment on table common_staff is '社員（共通）：ハブのログイン（会社ドメイン＋この名簿）と、各システムの担当者';
comment on column common_staff.role is '役割：admin（管理者）／manager（責任者）／staff（社員）';
comment on column common_staff.apps is '使ってよいシステムのキー（hub/lib/apps.ts）。{*}＝すべて';
comment on column common_staff.real_estate_agent_number is '宅地建物取引士の登録番号（宅建士でない人は空）';

-- ────────────────────────────────────────────────
-- common_customers（顧客）
-- ────────────────────────────────────────────────
create table if not exists common_customers (
  id text primary key default gen_random_uuid()::text,
  kind text not null check (kind in ('個人', '法人')),
  last_name text,
  first_name text,
  last_name_kana text,
  first_name_kana text,
  company_name text,
  company_name_kana text,
  legal_form text,
  representative_last_name text,
  representative_first_name text,
  representative_last_name_kana text,
  representative_first_name_kana text,
  contact_name text,
  contact_department text,
  phone text,
  email text,
  postal_code text,
  prefecture text,
  city text,
  street text,
  building text,
  birth_date date,
  gender text,
  nationality text,
  corporate_number text check (corporate_number is null or corporate_number ~ '^[0-9]{13}$'),
  details jsonb not null default '{}'::jsonb,
  note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (kind <> '個人' or (last_name is not null and first_name is not null)),
  check (kind <> '法人' or company_name is not null)
);
alter table common_customers
  add column if not exists staff_id text references common_staff (id),
  add column if not exists source text,
  add column if not exists rank text,
  add column if not exists merged_into text references common_customers (id),
  add column if not exists created_by text,
  add column if not exists updated_by text;
do $$ begin
  alter table common_customers add constraint common_customers_rank_check check (rank is null or rank in ('', 'A', 'B', 'C'));
exception when duplicate_object then null; end $$;
create index if not exists common_customers_phone_idx on common_customers (phone);
create index if not exists common_customers_email_idx on common_customers (email);
comment on table common_customers is '顧客（共通）：個人1人または法人1社。正本はハブ（ルールブック10章）';
comment on column common_customers.merged_into is '統合先の顧客ID。統合された顧客は消さずに残す';

-- ────────────────────────────────────────────────
-- common_owners（オーナー）
-- ────────────────────────────────────────────────
create table if not exists common_owners (
  id text primary key default gen_random_uuid()::text,
  kind text not null check (kind in ('個人', '法人')),
  name text not null,
  name_kana text,
  phone text,
  email text,
  postal_code text,
  prefecture text,
  city text,
  street text,
  building text,
  note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
-- 入居者名簿 0006 の口座の列（ハブでは使わない。見られる人はのちほど絞る）
alter table common_owners
  add column if not exists bank_name text,
  add column if not exists bank_branch_name text,
  add column if not exists bank_account_type text,
  add column if not exists bank_account_number text,
  add column if not exists bank_holder_kana text,
  add column if not exists staff_id text references common_staff (id),
  add column if not exists merged_into text references common_owners (id),
  add column if not exists created_by text,
  add column if not exists updated_by text;
comment on table common_owners is 'オーナー（共通）：物件の持ち主・賃貸人';

-- ────────────────────────────────────────────────
-- common_company（会社情報：1行だけ）
-- ────────────────────────────────────────────────
create table if not exists common_company (
  id int primary key default 1 check (id = 1),
  name text not null,
  name_kana text,
  representative text,
  postal_code text,
  address text,
  tel text,
  fax text,
  email text,
  website text,
  license text,
  management_registration text,
  association text,
  invoice_number text,
  business text,
  area text,
  hours text,
  holidays text,
  updated_at timestamptz not null default now(),
  updated_by text
);
comment on table common_company is '会社情報（共通）：正本。値は sources/会社情報/会社情報.md で確認できたものだけを入れる';
-- 代表者・所在地・電話・免許番号は 2026-12-21 に正式と確認（sources/会社情報/会社情報.md）

insert into common_company (id, name, name_kana, business, area, website,
  representative, address, tel, license, management_registration, association, invoice_number, hours, holidays)
values (1, '株式会社KAERO', 'カブシキガイシャカエロ', '不動産：売買仲介・買取再販・賃貸・管理',
  '川崎区、幸区、中原区、鶴見区、神奈川区、西区、中区', 'https://kaero-08.com/',
  '長田 憲児', '神奈川県川崎市幸区大宮町14-5 尊昌ビル6F', '044-589-5708', '神奈川県知事(1)第31916号',
  '【要確認】', '【要確認】', '【要確認】', '【要確認】', '【要確認】')
on conflict (id) do nothing;

commit;
