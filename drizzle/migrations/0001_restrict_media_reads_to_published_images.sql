drop policy if exists "media public read" on storage.objects;
create policy "media published read" on storage.objects for select to anon, authenticated using (
  bucket_id = 'media' and (
    exists (select 1 from public.gallery_images g where g.image_url = storage.objects.name)
    or exists (select 1 from public.team_members t where t.photo_url = storage.objects.name)
  )
);
create policy "media admin read" on storage.objects for select to authenticated using (bucket_id = 'media' and public.has_role(auth.uid(),'admin'));