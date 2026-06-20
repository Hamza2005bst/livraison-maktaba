-- ============================================================
-- Maktaba Livraison — initial schema
-- ============================================================

-- -------- cities --------
create table cities (
  id          uuid primary key default gen_random_uuid(),
  slug        text unique not null,
  name_fr     text not null,
  name_ar     text not null,
  delivery_fee numeric(10,2) not null,
  active      boolean not null default true,
  created_at  timestamptz not null default now()
);

alter table cities enable row level security;

create policy "cities_select_public"
  on cities for select
  using (active = true);

-- -------- orders --------
create table orders (
  id              uuid primary key default gen_random_uuid(),
  ref             bigint generated always as identity,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  customer_name   text not null,
  phone           text not null,
  city_id         uuid not null references cities(id),
  delivery_fee    numeric(10,2) not null,
  address         text not null,
  school_name     text not null,
  school_level    text not null,
  list_image_path text not null,
  notes           text,
  supplies_amount numeric(10,2),
  total_amount    numeric(10,2) generated always as (
    coalesce(supplies_amount, 0) + delivery_fee
  ) stored,
  status          text not null default 'new'
    check (status in ('new', 'preparing', 'ready', 'delivered'))
);

alter table orders enable row level security;

create policy "orders_select_authenticated"
  on orders for select
  to authenticated
  using (true);

create policy "orders_update_authenticated"
  on orders for update
  to authenticated
  using (true);

-- trigger: auto-update updated_at
create or replace function set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger orders_set_updated_at
  before update on orders
  for each row execute function set_updated_at();

-- -------- storage bucket --------
insert into storage.buckets (id, name, public)
values ('supply-lists', 'supply-lists', false)
on conflict (id) do nothing;
