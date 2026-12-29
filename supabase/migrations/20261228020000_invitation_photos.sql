-- Photos for website invitations. Guests load a photo by its unguessable address;
-- only the owner can upload, list or delete files, inside a folder named after their id.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('invitation-photos', 'invitation-photos', true, 1048576, array['image/jpeg']);

create policy "Customers can upload their photos"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'invitation-photos'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

create policy "Customers can view their photos"
on storage.objects for select to authenticated
using (
  bucket_id = 'invitation-photos'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

create policy "Customers can delete their photos"
on storage.objects for delete to authenticated
using (
  bucket_id = 'invitation-photos'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);
