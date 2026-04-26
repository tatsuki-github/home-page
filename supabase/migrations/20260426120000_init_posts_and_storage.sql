-- Posts table (JsonPost 正規化)
create table if not exists public.posts (
  slug text primary key,
  title text not null,
  post_date date not null,
  excerpt text,
  category text,
  tags text[] not null default '{}',
  thumbnail text,
  has_asuki_sticker boolean not null default false,
  published boolean,
  content text not null,
  html_content text,
  updated_at timestamptz not null default now(),
  constraint posts_category_check check (
    category is null
    or category in ('race', 'stadium', 'training', 'article')
  )
);

create index if not exists posts_post_date_desc on public.posts (post_date desc);

create index if not exists posts_published_list on public.posts (post_date desc)
  where (published is distinct from false);

create index if not exists posts_tags_gin on public.posts using gin (tags);

create or replace function public.set_posts_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists posts_set_updated_at on public.posts;
create trigger posts_set_updated_at
  before update on public.posts
  for each row execute function public.set_posts_updated_at();

alter table public.posts enable row level security;

drop policy if exists "posts_select_published_for_anon" on public.posts;
-- 公開記事: published が明示的に false でない行を anon でも参照可能（Data API 経由の誤用時も下書きは隠す）
create policy "posts_select_published_for_anon"
  on public.posts
  for select
  to anon, authenticated
  using (published is distinct from false);

-- 書き込みはサービスロール（RLS バイパス）または今後の admin 用ポリシーで。anon には付与しない。

-- Storage: 画像バケット
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'images',
  'images',
  true,
  10485760,
  array['image/jpeg', 'image/png', 'image/gif', 'image/webp']::text[]
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- 公開バケットのオブジェクトを誰でも読み取り可能
drop policy if exists "images_public_read" on storage.objects;
create policy "images_public_read"
  on storage.objects
  for select
  to public
  using (bucket_id = 'images');

-- アップロードは API（サービスロール）からのみ。service_role は RLS バイパス。
