-- Website invitations: a category for templates, and a published copy guests open by link.

alter table public.templates
  add column category text not null default 'pdf' check (category in ('pdf', 'website'));

insert into public.templates (id, name, category, price_paise, sale_price_paise) values
  ('palace-website', 'Royal Palace', 'website', 4900, 0);

-- "details" holds what only websites need, such as the wedding date and map link.
-- "published" is the copy guests see, so unfinished edits never reach them.
alter table public.invitations
  add column details jsonb not null default '{}'
    check (jsonb_typeof(details) = 'object' and octet_length(details::text) <= 10000),
  add column slug text unique,
  add column published jsonb,
  add column published_at timestamptz,
  add check (published_at is null or (slug is not null and published is not null));

-- Customers can write their details. The slug and published copy change only through
-- the functions below.
grant insert (details) on public.invitations to authenticated;
grant update (details) on public.invitations to authenticated;

-- Publishing is not an edit, so it must not change updated_at.
drop trigger invitations_set_updated_at on public.invitations;
create trigger invitations_set_updated_at
before update of template_id, title, pages, details on public.invitations
for each row execute function public.set_updated_at();

-- Copies the saved invitation to its public link. The link stays the same when republished.
create function public.publish_invitation(invitation_id uuid)
returns table (slug text, published_at timestamptz)
language plpgsql
security definer
set search_path = ''
as $$
begin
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
  from public.templates as t
  where i.id = invitation_id
    and i.user_id = (select auth.uid())
    and t.id = i.template_id
    and t.category = 'website'
  returning i.slug, i.published_at;

  if not found then
    raise exception 'Invitation not found' using errcode = 'P0002';
  end if;
end;
$$;

-- Takes the link offline. Publishing again brings back the same link.
create function public.unpublish_invitation(invitation_id uuid)
returns void
language sql
security definer
set search_path = ''
as $$
  update public.invitations
  set published_at = null, published = null
  where id = invitation_id and user_id = (select auth.uid());
$$;

-- The only way guests can read an invitation: one at a time, by its exact link.
create function public.get_published_invitation(link_slug text)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select published from public.invitations
  where slug = link_slug and published_at is not null;
$$;

revoke execute on function
  public.publish_invitation(uuid),
  public.unpublish_invitation(uuid),
  public.get_published_invitation(text)
from public, anon, authenticated;
grant execute on function public.publish_invitation(uuid), public.unpublish_invitation(uuid)
to authenticated;
grant execute on function public.get_published_invitation(text) to anon, authenticated;
