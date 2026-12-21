-- 株式会社KAERO 会社のSupabase：鍵（RLS）とIDを作る関数
-- 02_hub_tables.sql のあとに実行する。
-- ・ログインした人のメールが社員名簿にあり、有効なときだけ読み書きできる
-- ・社員名簿・会社情報を変えられるのは管理者だけ
-- ・操作の記録は追記だけ。見られるのは責任者以上
-- ・削除はしない（ID対応表の解除だけ責任者以上）
-- ・ログインしていない人（anon）は何もできない

begin;

-- ログインした人の社員情報
create or replace function hub_current_staff() returns common_staff
language sql stable security definer set search_path = public as $$
  select s.* from common_staff s
  where s.email = lower(coalesce(auth.jwt() ->> 'email', '')) and s.active
  limit 1
$$;

create or replace function hub_is_staff() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from common_staff s where s.email = lower(coalesce(auth.jwt() ->> 'email', '')) and s.active)
$$;

create or replace function hub_is_manager() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from common_staff s where s.email = lower(coalesce(auth.jwt() ->> 'email', '')) and s.active
    and s.role in ('admin', 'manager'))
$$;

create or replace function hub_is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from common_staff s where s.email = lower(coalesce(auth.jwt() ->> 'email', '')) and s.active
    and s.role = 'admin')
$$;

-- 次のIDを作る（社員だけが使える）
create or replace function hub_next_id(p_kind text) returns text
language plpgsql volatile security definer set search_path = public as $$
begin
  if not hub_is_staff() then raise exception 'not allowed'; end if;
  case p_kind
    when 'customer' then return 'CU-' || lpad(nextval('hub_seq_customer')::text, 6, '0');
    when 'owner' then return 'OW-' || lpad(nextval('hub_seq_owner')::text, 6, '0');
    when 'progress' then return 'PG-' || lpad(nextval('hub_seq_progress')::text, 6, '0');
    when 'staff' then
      if not hub_is_admin() then raise exception 'not allowed'; end if;
      return 'ST-' || lpad(nextval('hub_seq_staff')::text, 3, '0');
    else raise exception 'unknown kind %', p_kind;
  end case;
end $$;

revoke all on function hub_current_staff() from public, anon;
revoke all on function hub_is_staff() from public, anon;
revoke all on function hub_is_manager() from public, anon;
revoke all on function hub_is_admin() from public, anon;
revoke all on function hub_next_id(text) from public, anon;
grant execute on function hub_current_staff() to authenticated;
grant execute on function hub_is_staff() to authenticated;
grant execute on function hub_is_manager() to authenticated;
grant execute on function hub_is_admin() to authenticated;
grant execute on function hub_next_id(text) to authenticated;

-- 表の権限
do $$
declare t text;
begin
  foreach t in array array['common_staff', 'common_customers', 'common_owners', 'common_company',
    'hub_external_refs', 'hub_progress', 'hub_progress_events', 'hub_audit_logs']
  loop
    execute format('alter table %I enable row level security', t);
    execute format('revoke all on table %I from anon', t);
    execute format('grant select, insert, update on table %I to authenticated', t);
  end loop;
end $$;
grant delete on table hub_external_refs to authenticated;
revoke update on table hub_audit_logs from authenticated;
revoke update on table hub_progress_events from authenticated;

-- 一度流したあとに流し直せるよう、作る前に消す
drop policy if exists hub_staff_select on common_staff;
drop policy if exists hub_staff_insert on common_staff;
drop policy if exists hub_staff_update on common_staff;
drop policy if exists hub_company_select on common_company;
drop policy if exists hub_company_write on common_company;
drop policy if exists hub_company_update on common_company;
drop policy if exists hub_customers_select on common_customers;
drop policy if exists hub_customers_insert on common_customers;
drop policy if exists hub_customers_update on common_customers;
drop policy if exists hub_owners_select on common_owners;
drop policy if exists hub_owners_insert on common_owners;
drop policy if exists hub_owners_update on common_owners;
drop policy if exists hub_refs_select on hub_external_refs;
drop policy if exists hub_refs_insert on hub_external_refs;
drop policy if exists hub_refs_update on hub_external_refs;
drop policy if exists hub_refs_delete on hub_external_refs;
drop policy if exists hub_progress_select on hub_progress;
drop policy if exists hub_progress_insert on hub_progress;
drop policy if exists hub_progress_update on hub_progress;
drop policy if exists hub_events_select on hub_progress_events;
drop policy if exists hub_events_insert on hub_progress_events;
drop policy if exists hub_audit_select on hub_audit_logs;
drop policy if exists hub_audit_insert on hub_audit_logs;

-- 社員名簿：社員は見るだけ、変えるのは管理者
create policy hub_staff_select on common_staff for select to authenticated using (hub_is_staff());
create policy hub_staff_insert on common_staff for insert to authenticated with check (hub_is_admin());
create policy hub_staff_update on common_staff for update to authenticated using (hub_is_admin()) with check (hub_is_admin());

-- 会社情報：社員は見るだけ、変えるのは管理者
create policy hub_company_select on common_company for select to authenticated using (hub_is_staff());
create policy hub_company_write on common_company for insert to authenticated with check (hub_is_admin());
create policy hub_company_update on common_company for update to authenticated using (hub_is_admin()) with check (hub_is_admin());

-- 顧客・オーナー：社員は見る・登録・変更（削除はしない）
create policy hub_customers_select on common_customers for select to authenticated using (hub_is_staff());
create policy hub_customers_insert on common_customers for insert to authenticated with check (hub_is_staff());
create policy hub_customers_update on common_customers for update to authenticated using (hub_is_staff()) with check (hub_is_staff());
create policy hub_owners_select on common_owners for select to authenticated using (hub_is_staff());
create policy hub_owners_insert on common_owners for insert to authenticated with check (hub_is_staff());
create policy hub_owners_update on common_owners for update to authenticated using (hub_is_staff()) with check (hub_is_staff());

-- ID対応表：社員は見る・登録。付け替え・解除は責任者以上
create policy hub_refs_select on hub_external_refs for select to authenticated using (hub_is_staff());
create policy hub_refs_insert on hub_external_refs for insert to authenticated with check (hub_is_staff());
create policy hub_refs_update on hub_external_refs for update to authenticated using (hub_is_manager()) with check (hub_is_manager());
create policy hub_refs_delete on hub_external_refs for delete to authenticated using (hub_is_manager());

-- 進捗：社員は見る・登録・変更
create policy hub_progress_select on hub_progress for select to authenticated using (hub_is_staff());
create policy hub_progress_insert on hub_progress for insert to authenticated with check (hub_is_staff());
create policy hub_progress_update on hub_progress for update to authenticated using (hub_is_staff()) with check (hub_is_staff());
create policy hub_events_select on hub_progress_events for select to authenticated using (hub_is_staff());
create policy hub_events_insert on hub_progress_events for insert to authenticated with check (hub_is_staff());

-- 操作の記録：社員は自分の操作を追記するだけ、見るのは責任者以上
create policy hub_audit_insert on hub_audit_logs for insert to authenticated
  with check (hub_is_staff() and actor_email = lower(coalesce(auth.jwt() ->> 'email', '')));
create policy hub_audit_select on hub_audit_logs for select to authenticated using (hub_is_manager());

commit;
