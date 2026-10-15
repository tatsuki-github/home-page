-- images バケットへ INSERT/UPDATE/DELETE する移行スクリプト等は service_role キーで実行する。
-- 一部の環境で Storage 用 RLS が insert を拒否するため、JWT の role が service_role のとき明示的に許可する。
-- クライアントに service キーを埋めないこと。

drop policy if exists "images_service_role_all" on storage.objects;

create policy "images_service_role_all"
  on storage.objects
  for all
  to public
  using (
    bucket_id = 'images'
    and coalesce((auth.jwt() ->> 'role'), '') = 'service_role'
  )
  with check (
    bucket_id = 'images'
    and coalesce((auth.jwt() ->> 'role'), '') = 'service_role'
  );
