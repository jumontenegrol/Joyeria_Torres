-- Esquema inicial del catálogo Joyería Torres.
create schema if not exists extensions;
create extension if not exists pgcrypto with schema extensions;

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.materials (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  kind text not null check (kind in ('metal', 'piedra', 'otro')),
  color_hex text,
  created_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  reference text not null unique,
  name text not null,
  description text,
  price_cop integer not null check (price_cop >= 0),
  category_id uuid references public.categories(id) on delete set null,
  size_label text,
  dimensions text,
  weight_grams numeric(8, 3) check (weight_grams is null or weight_grams >= 0),
  main_material_label text,
  is_published boolean not null default false,
  is_featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.product_materials (
  product_id uuid not null references public.products(id) on delete cascade,
  material_id uuid not null references public.materials(id) on delete restrict,
  percentage numeric(5, 2) check (percentage is null or percentage between 0 and 100),
  detail text,
  primary key (product_id, material_id)
);

create table if not exists public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  role text not null check (role in ('principal', 'hover', 'caja', 'puesta', 'extra')),
  storage_path text not null,
  alt text not null default '',
  sort_order integer not null default 0,
  width integer check (width is null or width > 0),
  height integer check (height is null or height > 0),
  created_at timestamptz not null default now()
);

create unique index if not exists product_images_one_primary_role
  on public.product_images(product_id, role)
  where role in ('principal', 'hover', 'caja', 'puesta');
create index if not exists products_category_id_idx on public.products(category_id);
create index if not exists products_published_created_idx on public.products(is_published, created_at desc);
create index if not exists product_materials_material_id_idx on public.product_materials(material_id);
create index if not exists product_images_product_order_idx on public.product_images(product_id, sort_order);

create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists products_set_updated_at on public.products;
create trigger products_set_updated_at
before update on public.products
for each row execute function public.set_updated_at();

-- Security-definer avoids RLS recursion when policies check admin membership.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.admins a where a.user_id = (select auth.uid())
  );
$$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- Serialize composition updates on the owning product so concurrent writes
-- cannot both pass the <= 100% rule.
create or replace function public.validate_product_material_percentage()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  existing_total numeric;
begin
  if tg_op = 'UPDATE' then
    perform 1 from public.products p
     where p.id in (old.product_id, new.product_id)
     order by p.id
     for update;

    select coalesce(sum(pm.percentage), 0)
      into existing_total
      from public.product_materials pm
     where pm.product_id = new.product_id
       and (pm.product_id, pm.material_id) <> (old.product_id, old.material_id);
  else
    perform 1 from public.products p where p.id = new.product_id for update;

    select coalesce(sum(pm.percentage), 0)
      into existing_total
      from public.product_materials pm
     where pm.product_id = new.product_id;
  end if;

  if existing_total + coalesce(new.percentage, 0) > 100 then
    raise exception 'La composición de materiales no puede superar el 100%% por producto.'
      using errcode = '23514';
  end if;
  return new;
end;
$$;

drop trigger if exists product_materials_validate_percentage on public.product_materials;
create trigger product_materials_validate_percentage
before insert or update on public.product_materials
for each row execute function public.validate_product_material_percentage();

alter table public.categories enable row level security;
alter table public.materials enable row level security;
alter table public.products enable row level security;
alter table public.product_materials enable row level security;
alter table public.product_images enable row level security;
alter table public.admins enable row level security;

-- Public may read published products and their related catalog data.
drop policy if exists "Public reads published products" on public.products;
create policy "Public reads published products" on public.products
  for select to anon, authenticated using (is_published or (select public.is_admin()));
drop policy if exists "Admins manage products" on public.products;
create policy "Admins manage products" on public.products
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

drop policy if exists "Public reads used categories" on public.categories;
create policy "Public reads used categories" on public.categories
  for select to anon, authenticated using (
    exists (select 1 from public.products p where p.category_id = categories.id and p.is_published)
    or (select public.is_admin())
  );
drop policy if exists "Admins manage categories" on public.categories;
create policy "Admins manage categories" on public.categories
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

drop policy if exists "Public reads used materials" on public.materials;
create policy "Public reads used materials" on public.materials
  for select to anon, authenticated using (
    exists (
      select 1 from public.product_materials pm
      join public.products p on p.id = pm.product_id
      where pm.material_id = materials.id and p.is_published
    ) or (select public.is_admin())
  );
drop policy if exists "Admins manage materials" on public.materials;
create policy "Admins manage materials" on public.materials
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

drop policy if exists "Public reads published product materials" on public.product_materials;
create policy "Public reads published product materials" on public.product_materials
  for select to anon, authenticated using (
    exists (select 1 from public.products p where p.id = product_materials.product_id and p.is_published)
    or (select public.is_admin())
  );
drop policy if exists "Admins manage product materials" on public.product_materials;
create policy "Admins manage product materials" on public.product_materials
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

drop policy if exists "Public reads published product images" on public.product_images;
create policy "Public reads published product images" on public.product_images
  for select to anon, authenticated using (
    exists (select 1 from public.products p where p.id = product_images.product_id and p.is_published)
    or (select public.is_admin())
  );
drop policy if exists "Admins manage product images" on public.product_images;
create policy "Admins manage product images" on public.product_images
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

-- A signed-in user can check their own membership; only existing admins can write.
drop policy if exists "Users read own admin membership" on public.admins;
create policy "Users read own admin membership" on public.admins
  for select to authenticated using (user_id = (select auth.uid()) or (select public.is_admin()));
drop policy if exists "Admins manage admin memberships" on public.admins;
create policy "Admins manage admin memberships" on public.admins
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

-- Explicit grants complement RLS; anon never receives write access.
grant select on public.categories, public.materials, public.products,
  public.product_materials, public.product_images to anon, authenticated;
grant select, insert, update, delete on public.categories, public.materials,
  public.products, public.product_materials, public.product_images, public.admins to authenticated;
revoke insert, update, delete on public.categories, public.materials, public.products,
  public.product_materials, public.product_images, public.admins from anon;

insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do update set public = excluded.public;

drop policy if exists "Public reads product images" on storage.objects;
create policy "Public reads product images" on storage.objects
  for select to anon, authenticated using (bucket_id = 'product-images');
drop policy if exists "Admins upload product images" on storage.objects;
create policy "Admins upload product images" on storage.objects
  for insert to authenticated with check (
    bucket_id = 'product-images' and (select public.is_admin())
  );
drop policy if exists "Admins update product images" on storage.objects;
create policy "Admins update product images" on storage.objects
  for update to authenticated using (
    bucket_id = 'product-images' and (select public.is_admin())
  ) with check (bucket_id = 'product-images' and (select public.is_admin()));
drop policy if exists "Admins delete product images" on storage.objects;
create policy "Admins delete product images" on storage.objects
  for delete to authenticated using (
    bucket_id = 'product-images' and (select public.is_admin())
  );
