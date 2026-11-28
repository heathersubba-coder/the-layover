-- Website links and photos on entries, plus a waitlist for the public front page.

alter table recommendations
  add column if not exists url text check (url is null or char_length(url) <= 500),
  add column if not exists photo_path text;

-- Photo storage. The bucket is public-read (files are only reachable by their
-- unguessable path); only signed-in members can upload, and only into a folder
-- named after their own user id.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('entry-photos', 'entry-photos', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

create policy "members can upload photos to their own folder"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'entry-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "members can delete their own photos"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'entry-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- Waitlist. Written to only by a server route using the service role key,
-- so RLS is on with no policies (deny-all for everyone else).
create table if not exists waitlist (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) <= 120),
  email text not null check (char_length(email) <= 254),
  referred_by text check (referred_by is null or char_length(referred_by) <= 200),
  created_at timestamptz not null default now()
);
create unique index if not exists waitlist_email_key on waitlist (lower(email));
alter table waitlist enable row level security;
