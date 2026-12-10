-- Files with a test's topics (worksheet photos, PDFs, notes) that Ollie reads for a study guide.
-- Private; each user can only upload to and delete from their own folder. The study-guide edge
-- function reads them with the service role and deletes them once the guide is written.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'topic-files', 'topic-files', false, 10485760,
  array['application/pdf', 'image/png', 'image/jpeg', 'image/webp', 'image/heic', 'image/heif', 'text/plain', 'text/markdown']
);

create policy "Upload own topic files" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'topic-files' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "Delete own topic files" on storage.objects
  for delete to authenticated
  using (bucket_id = 'topic-files' and (storage.foldername(name))[1] = (select auth.uid())::text);

-- Removing a file through the Storage API also needs read access to it.
create policy "Read own topic files" on storage.objects
  for select to authenticated
  using (bucket_id = 'topic-files' and (storage.foldername(name))[1] = (select auth.uid())::text);
