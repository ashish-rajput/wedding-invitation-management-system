-- Aarambh: templates, saved invitations, orders and RSVPs.
-- All money is stored in paise (4900 = ₹49), the unit Razorpay uses.

create table public.templates (
  id text primary key,
  name text not null,
  price_paise integer not null check (price_paise >= 0),
  sale_price_paise integer not null check (sale_price_paise >= 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  check (sale_price_paise <= price_paise)
);

create table public.invitations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  template_id text not null references public.templates (id),
  title text not null check (char_length(title) <= 200),
  pages jsonb not null check (jsonb_typeof(pages) = 'array' and octet_length(pages::text) <= 100000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index invitations_user_id_idx on public.invitations (user_id, updated_at desc);
create index invitations_template_id_idx on public.invitations (template_id);

-- Orders outlive the invitation and account they belong to, as payment records.
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id) on delete set null,
  invitation_id uuid references public.invitations (id) on delete set null,
  template_id text not null references public.templates (id),
  amount_paise integer not null check (amount_paise >= 0),
  currency text not null default 'INR' check (currency = 'INR'),
  status text not null default 'created' check (status in ('created', 'paid', 'failed', 'refunded')),
  razorpay_order_id text unique,
  razorpay_payment_id text unique,
  created_at timestamptz not null default now(),
  paid_at timestamptz,
  check (status <> 'paid' or paid_at is not null)
);

create index orders_user_id_idx on public.orders (user_id, created_at desc);
create index orders_invitation_id_idx on public.orders (invitation_id);
create index orders_template_id_idx on public.orders (template_id);

create table public.rsvps (
  id uuid primary key default gen_random_uuid(),
  invitation_id uuid not null references public.invitations (id) on delete cascade,
  guest_name text not null check (char_length(trim(guest_name)) between 1 and 120),
  attending boolean not null,
  guest_count integer not null default 1 check (guest_count between 0 and 50),
  created_at timestamptz not null default now()
);

create index rsvps_invitation_id_idx on public.rsvps (invitation_id, created_at desc);

create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger invitations_set_updated_at
before update on public.invitations
for each row execute function public.set_updated_at();

-- Privileges: start from nothing, then allow only what each role needs.
-- service_role is used by server code only; its key must never reach the browser.
revoke all on public.templates, public.invitations, public.orders, public.rsvps from anon, authenticated;
grant all on public.templates, public.invitations, public.orders, public.rsvps to service_role;

grant select on public.templates to anon, authenticated;
grant select, delete on public.invitations to authenticated;
grant insert (id, template_id, title, pages) on public.invitations to authenticated;
grant update (template_id, title, pages) on public.invitations to authenticated;
grant select on public.orders to authenticated;
grant select, delete on public.rsvps to authenticated;

-- Row level security: which rows each role can reach.
alter table public.templates enable row level security;
alter table public.invitations enable row level security;
alter table public.orders enable row level security;
alter table public.rsvps enable row level security;

create policy "Anyone can view active templates"
on public.templates for select to anon, authenticated
using (is_active);

create policy "Customers can view their invitations"
on public.invitations for select to authenticated
using (user_id = (select auth.uid()));

create policy "Customers can create their invitations"
on public.invitations for insert to authenticated
with check (user_id = (select auth.uid()));

create policy "Customers can edit their invitations"
on public.invitations for update to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

create policy "Customers can delete their invitations"
on public.invitations for delete to authenticated
using (user_id = (select auth.uid()));

-- No insert or update policy: only server code may create orders or mark them paid.
create policy "Customers can view their orders"
on public.orders for select to authenticated
using (user_id = (select auth.uid()));

-- Guests cannot submit RSVPs yet; that arrives with the shareable guest link.
create policy "Hosts can view their RSVPs"
on public.rsvps for select to authenticated
using (exists (
  select 1 from public.invitations
  where invitations.id = rsvps.invitation_id and invitations.user_id = (select auth.uid())
));

create policy "Hosts can delete their RSVPs"
on public.rsvps for delete to authenticated
using (exists (
  select 1 from public.invitations
  where invitations.id = rsvps.invitation_id and invitations.user_id = (select auth.uid())
));

insert into public.templates (id, name, price_paise, sale_price_paise) values
  ('palace', 'Royal Palace', 4900, 0),
  ('ivory-garden', 'Ivory Garden', 4900, 0),
  ('modern-vows', 'Modern Vows', 4900, 0);
