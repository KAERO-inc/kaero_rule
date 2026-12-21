-- 株式会社KAERO 会社のSupabase：最初の管理者を1人だけ登録する
-- 03_security.sql のあとに、メールアドレスを書き換えてから1回だけ実行する。
-- 2人目からは、ハブの「社員名簿」の画面で管理者が登録する。
-- ※ このファイルに本物のメールアドレスを書いたまま GitHub に保存しない（SQL Editor の中だけで書き換える）

insert into common_staff (id, name, name_kana, email, role, apps, active, sort_order)
values ('ST-' || lpad(nextval('hub_seq_staff')::text, 3, '0'), '長田', 'オサダ', lower('ここに会社のメールアドレス'), 'admin', '{*}', true, 1)
on conflict (email) do update set role = 'admin', active = true, apps = '{*}';
