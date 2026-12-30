-- Website invitations with a price must be paid for before they are published.

-- One unpaid order at a time, so opening the payment window twice reuses the same order.
create unique index orders_one_open_per_invitation_idx
on public.orders (invitation_id) where status = 'created';

-- What the signed-in customer still has to pay to publish, in paise. Null when the
-- invitation is not a website of theirs. Paying once covers every later edit, and so does
-- having published while the design was free, unless the payment was refunded.
create function public.invitation_amount_due(invitation_id uuid)
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select case
    when exists (
      select 1 from public.orders as o where o.invitation_id = i.id and o.status = 'paid'
    ) then 0
    when i.slug is not null and not exists (
      select 1 from public.orders as o where o.invitation_id = i.id and o.status = 'refunded'
    ) then 0
    else t.sale_price_paise
  end
  from public.invitations as i
  join public.templates as t on t.id = i.template_id
  where i.id = $1
    and i.user_id = (select auth.uid())
    and t.category = 'website';
$$;

revoke execute on function public.invitation_amount_due(uuid) from public, anon, authenticated;
grant execute on function public.invitation_amount_due(uuid) to authenticated;

-- Same as before, plus the payment check. Its permissions are kept.
create or replace function public.publish_invitation(invitation_id uuid)
returns table (slug text, published_at timestamptz)
language plpgsql
security definer
set search_path = ''
as $$
declare
  amount_due integer := public.invitation_amount_due(invitation_id);
begin
  if amount_due is null then
    raise exception 'Invitation not found' using errcode = 'P0002';
  elsif amount_due > 0 then
    -- PT402 makes the API answer with HTTP 402, Payment Required.
    raise exception 'Payment required' using errcode = 'PT402';
  end if;

  return query
  update public.invitations as i
  set
    slug = coalesce(
      i.slug,
      coalesce(
        nullif(trim(both '-' from left(regexp_replace(lower(i.title), '[^a-z0-9]+', '-', 'g'), 40)), ''),
        'wedding'
      ) || '-' || left(replace(gen_random_uuid()::text, '-', ''), 8)
    ),
    published = jsonb_build_object(
      'templateId', i.template_id, 'title', i.title, 'pages', i.pages, 'details', i.details
    ),
    published_at = now()
  where i.id = invitation_id and i.user_id = (select auth.uid())
  returning i.slug, i.published_at;
end;
$$;
