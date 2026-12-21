-- 株式会社KAERO 会社のSupabase：ハブ（マスターシステム）だけで使う表（hub_）
-- 01_common_tables.sql のあとに実行する。

begin;

-- IDの連番（ルールブック 10-2）
create sequence if not exists hub_seq_customer;
create sequence if not exists hub_seq_owner;
create sequence if not exists hub_seq_staff;
create sequence if not exists hub_seq_progress;

-- ────────────────────────────────────────────────
-- hub_external_refs（ID対応表）：ハブのID ⇔ 各システムのID
-- ────────────────────────────────────────────────
create table if not exists hub_external_refs (
  id text primary key default gen_random_uuid()::text,
  kind text not null check (kind in ('customer', 'owner', 'property', 'room', 'contract', 'deal', 'staff')),
  master_id text not null,
  system text not null check (system in ('kokyaku', 'baikei', 'shuueki', 'tsuikyaku', 'zumen', 'nyukyosha', 'chinryo')),
  external_id text not null,
  note text,
  created_at timestamptz not null default now(),
  created_by text,
  unique (system, kind, external_id)
);
create index if not exists hub_external_refs_master_idx on hub_external_refs (master_id);
comment on table hub_external_refs is 'ID対応表：ハブの顧客・オーナーなどと、各システムのIDのひも付け。各システムのデータは動かさない';

-- ────────────────────────────────────────────────
-- hub_progress（進捗ボード）
-- ────────────────────────────────────────────────
create table if not exists hub_progress (
  id text primary key,
  kind text not null check (kind in ('売買', '賃貸', '管理', 'その他')),
  title text not null,
  stage text not null,
  customer_id text references common_customers (id),
  owner_id text references common_owners (id),
  system text,
  external_id text,
  staff_id text references common_staff (id),
  due_date date,
  note text,
  closed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by text,
  updated_by text
);
create index if not exists hub_progress_open_idx on hub_progress (closed, kind);
comment on table hub_progress is '進捗：売買の案件・賃貸の手続きなどの「いまどこか」。最初は手で登録する';

create table if not exists hub_progress_events (
  id text primary key default gen_random_uuid()::text,
  progress_id text not null references hub_progress (id),
  from_stage text,
  to_stage text,
  note text,
  at timestamptz not null default now(),
  by_staff_id text
);
create index if not exists hub_progress_events_idx on hub_progress_events (progress_id, at desc);

-- ────────────────────────────────────────────────
-- hub_audit_logs（操作の記録：追記だけ。直さない・消さない）
-- ────────────────────────────────────────────────
create table if not exists hub_audit_logs (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  actor_staff_id text,
  actor_email text,
  action text not null,
  target_kind text,
  target_id text,
  detail text
);
create index if not exists hub_audit_logs_at_idx on hub_audit_logs (at desc);

commit;
