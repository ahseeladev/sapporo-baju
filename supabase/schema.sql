-- Run this in Supabase: SQL Editor

create table if not exists public.orders (
  order_id bigint generated always as identity primary key,
  name text not null check (char_length(trim(name)) between 1 and 100),
  parent_order_id bigint references public.orders(order_id) on delete set null,
  relationship text not null default 'Standalone'
    check (relationship in ('Head', 'Spouse', 'Child', 'Other', 'Standalone')),
  size_category text not null check (size_category in ('Kid', 'Adult', 'Muslimah')),
  size text not null check (char_length(trim(size)) between 1 and 20),
  sleeve_type text,
  custom_display_number text,
  custom_display_name text,
  memo text,
  delete_flag boolean not null default false,
  created_at timestamptz not null default now(),
  constraint parent_order_cannot_be_self check (parent_order_id is null or parent_order_id <> order_id)
);

alter table public.orders add column if not exists sleeve_type text;
alter table public.orders drop constraint if exists orders_sleeve_type_check;
alter table public.orders
  add constraint orders_sleeve_type_check
  check (sleeve_type is null or sleeve_type in ('Short Sleeve', 'Long Sleeve'));

alter table public.orders drop constraint if exists orders_size_category_check;
alter table public.orders
  add constraint orders_size_category_check
  check (size_category in ('Kid', 'Adult', 'Muslimah'));

create index if not exists orders_created_at_idx
  on public.orders(created_at desc);

create index if not exists orders_parent_order_id_idx
  on public.orders(parent_order_id);

alter table public.orders enable row level security;

-- Allow the public pre-order page to insert new orders.
drop policy if exists "Public can create shirt orders" on public.orders;
create policy "Public can create shirt orders"
  on public.orders
  for insert
  to anon, authenticated
  with check (delete_flag = false);

-- Hide soft-deleted records from signed-in dashboard users.
drop policy if exists "Authenticated users can read active shirt orders" on public.orders;
create policy "Authenticated users can read active shirt orders"
  on public.orders
  for select
  to authenticated
  using (delete_flag = false);

drop policy if exists "Authenticated users can update shirt orders" on public.orders;
create policy "Authenticated users can update shirt orders"
  on public.orders
  for update
  to authenticated
  using (true)
  with check (true);

drop policy if exists "Authenticated users can delete shirt orders" on public.orders;
create policy "Authenticated users can delete shirt orders"
  on public.orders
  for delete
  to authenticated
  using (true);

drop policy if exists "Public can edit or soft delete active shirt orders" on public.orders;
create policy "Public can edit or soft delete active shirt orders"
  on public.orders
  as permissive
  for update
  to anon, authenticated
  using (true)
  with check (true);

drop policy if exists "Public can read active shirt orders" on public.orders;
create policy "Public can read active shirt orders"
  on public.orders
  for select
  to anon, authenticated
  using (delete_flag = false);

grant usage on schema public to anon, authenticated, service_role;
grant insert on table public.orders to anon, authenticated;
grant select, update on table public.orders to anon, authenticated;
grant select, insert, update, delete on table public.orders to authenticated, service_role;

-- Secure edit authorization is handled per card by the frontend private code.

-- Public, read-only order summary view. It deliberately excludes edit tokens and memo.
create or replace view public.ordered_shirt_list with (security_invoker=false) as
select
  order_id,
  name,
  parent_order_id,
  relationship,
  size_category,
  size,
  custom_display_number,
  custom_display_name,
  created_at,
  sleeve_type
from public.orders
where delete_flag = false;

grant select on public.ordered_shirt_list to anon, authenticated;

-- Optional server-side soft-delete RPC. Run this section after the table policies.
create or replace function public.soft_delete_order(order_id_input bigint)
returns boolean
language sql
security definer
set search_path = public
as $$
  update public.orders
  set delete_flag = true
  where order_id = order_id_input
    and delete_flag = false;

  select true;
$$;

revoke all on function public.soft_delete_order(bigint) from public, anon, authenticated;
grant execute on function public.soft_delete_order(bigint) to anon, authenticated;

-- Payment tracking: unpaid -> pending (customer ticked "I've paid") -> confirmed (admin).
alter table public.orders add column if not exists payment_status text not null default 'unpaid';
alter table public.orders add column if not exists paid_marked_at timestamptz;
alter table public.orders add column if not exists paid_confirmed_at timestamptz;
alter table public.orders drop constraint if exists orders_payment_status_check;
alter table public.orders
  add constraint orders_payment_status_check
  check (payment_status in ('unpaid', 'pending', 'confirmed'));

-- Public users can no longer write payment columns directly; they must use the RPCs below.
revoke update on table public.orders from anon;
grant update (name, size_category, size, sleeve_type, custom_display_number, custom_display_name, memo, delete_flag)
  on table public.orders to anon;

-- create or replace cannot add columns in the middle, so recreate the view with the new column last.
create or replace view public.ordered_shirt_list with (security_invoker=false) as
select
  order_id,
  name,
  parent_order_id,
  relationship,
  size_category,
  size,
  custom_display_number,
  custom_display_name,
  created_at,
  sleeve_type,
  payment_status
from public.orders
where delete_flag = false;

grant select on public.ordered_shirt_list to anon, authenticated;

-- CHANGE THIS PASSWORD before running.
create or replace function public.payment_admin_ok(password_input text)
returns boolean
language sql
immutable
as $$ select password_input = '1234'; $$;

create or replace function public.check_payment_admin(password_input text)
returns boolean
language sql
security definer
set search_path = public
as $$ select public.payment_admin_ok(password_input); $$;

-- Customer: toggle between unpaid and pending. Confirmed orders cannot be changed here.
create or replace function public.set_order_paid_mark(order_id_input bigint, paid boolean)
returns boolean
language sql
security definer
set search_path = public
as $$
  update public.orders
  set payment_status = case when paid then 'pending' else 'unpaid' end,
      paid_marked_at = case when paid then now() else null end
  where order_id = order_id_input
    and delete_flag = false
    and payment_status <> 'confirmed';
  select true;
$$;

-- Admin: set any status after checking the password.
create or replace function public.set_order_payment_status(order_id_input bigint, status_input text, password_input text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.payment_admin_ok(password_input) then
    raise exception 'Invalid admin password';
  end if;
  if status_input not in ('unpaid', 'pending', 'confirmed') then
    raise exception 'Invalid payment status';
  end if;
  update public.orders
  set payment_status = status_input,
      paid_confirmed_at = case when status_input = 'confirmed' then now() else null end,
      paid_marked_at = case when status_input = 'unpaid' then null else coalesce(paid_marked_at, now()) end
  where order_id = order_id_input and delete_flag = false;
  return true;
end;
$$;

revoke all on function public.payment_admin_ok(text) from public, anon, authenticated;
revoke all on function public.check_payment_admin(text) from public;
revoke all on function public.set_order_paid_mark(bigint, boolean) from public;
revoke all on function public.set_order_payment_status(bigint, text, text) from public;
grant execute on function public.check_payment_admin(text) to anon, authenticated;
grant execute on function public.set_order_paid_mark(bigint, boolean) to anon, authenticated;
grant execute on function public.set_order_payment_status(bigint, text, text) to anon, authenticated;
