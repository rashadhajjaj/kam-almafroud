-- Run in Supabase SQL Editor. Safe baseline RLS for self-service marketplace.
create extension if not exists pgcrypto;
create table if not exists public.suppliers (
 id uuid primary key references auth.users(id) on delete cascade,
 business_name text not null check (length(trim(business_name)) between 2 and 120),
 contact_url text not null check (contact_url ~ '^https://[^[:space:]]+$'),
 verified boolean not null default false,
 created_at timestamptz not null default now()
);
create table if not exists public.offers (
 id uuid primary key default gen_random_uuid(),
 supplier_id uuid not null references public.suppliers(id) on delete cascade,
 product_name text not null check (length(trim(product_name)) between 2 and 200),
 category text not null,
 description text default '',
 price numeric(12,2) not null check (price > 0),
 delivery_fee numeric(12,2) not null default 0 check (delivery_fee >= 0),
 city text not null check (length(trim(city)) between 2 and 100),
 valid_from date not null default current_date,
 valid_until date not null,
 is_available boolean not null default true,
 contact_url text not null check (contact_url ~ '^https://[^[:space:]]+$'),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 constraint valid_date_range check (valid_until >= valid_from)
);
create index if not exists offers_active_idx on public.offers(category,valid_until,valid_from) where is_available=true;
create index if not exists offers_supplier_idx on public.offers(supplier_id);
create table if not exists public.contact_clicks (
 id bigint generated always as identity primary key,
 offer_id uuid not null references public.offers(id) on delete cascade,
 clicked_at timestamptz not null default now()
);
alter table public.suppliers enable row level security;
alter table public.offers enable row level security;
alter table public.contact_clicks enable row level security;
-- Explicit column grants ensure suppliers cannot self-verify.
revoke all on public.suppliers from anon,authenticated;
grant select on public.suppliers to anon,authenticated;
grant insert(id,business_name,contact_url) on public.suppliers to authenticated;
grant update(business_name,contact_url) on public.suppliers to authenticated;
grant select,insert,update,delete on public.offers to authenticated;
grant select on public.offers to anon;
grant insert(offer_id) on public.contact_clicks to anon,authenticated;
create policy "suppliers readable" on public.suppliers for select to anon,authenticated using (true);
create policy "supplier creates own" on public.suppliers for insert to authenticated with check (id=auth.uid() and verified=false);
create policy "supplier updates own" on public.suppliers for update to authenticated using(id=auth.uid()) with check(id=auth.uid());
create policy "public sees current offers" on public.offers for select to anon using (is_available and valid_from<=current_date and valid_until>=current_date);
create policy "authenticated sees current or own offers" on public.offers for select to authenticated using (supplier_id=auth.uid() or (is_available and valid_from<=current_date and valid_until>=current_date));
create policy "supplier inserts own" on public.offers for insert to authenticated with check(supplier_id=auth.uid());
create policy "supplier updates own" on public.offers for update to authenticated using(supplier_id=auth.uid()) with check(supplier_id=auth.uid());
create policy "supplier deletes own" on public.offers for delete to authenticated using(supplier_id=auth.uid());
create policy "record clicks for active offers" on public.contact_clicks for insert to anon,authenticated with check (exists(select 1 from public.offers where id=offer_id and is_available and valid_from<=current_date and valid_until>=current_date));
create or replace function public.my_contact_click_count() returns bigint language sql security definer set search_path=public as $$
 select count(*) from public.contact_clicks c join public.offers o on o.id=c.offer_id where o.supplier_id=auth.uid();
$$;
revoke all on function public.my_contact_click_count() from public;
grant execute on function public.my_contact_click_count() to authenticated;
create or replace function public.adjust_my_prices(percentage numeric) returns void language plpgsql security invoker set search_path=public as $$
begin
 if percentage <= -100 or percentage > 1000 or percentage is null then raise exception 'Invalid percentage'; end if;
 update public.offers set price=greatest(0.01,round(price*(1+percentage/100),2)),updated_at=now() where supplier_id=auth.uid();
end;
$$;
revoke all on function public.adjust_my_prices(numeric) from public;
grant execute on function public.adjust_my_prices(numeric) to authenticated;
