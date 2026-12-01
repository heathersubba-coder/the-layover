-- Comments on recommendations. Any signed-in member can read and add comments;
-- you can only post as yourself and only delete your own.

create table comments (
  id uuid primary key default gen_random_uuid(),
  recommendation_id uuid not null references recommendations (id) on delete cascade,
  author_id uuid not null references members (id) on delete cascade,
  body text not null check (char_length(btrim(body)) between 1 and 1000),
  created_at timestamptz not null default now()
);

create index comments_recommendation_idx on comments (recommendation_id, created_at);

alter table comments enable row level security;

create policy "comments are readable by any authenticated member"
  on comments for select
  to authenticated
  using (true);

create policy "a member can comment as themselves"
  on comments for insert
  to authenticated
  with check (author_id = auth.uid());

create policy "a member can delete their own comment"
  on comments for delete
  to authenticated
  using (author_id = auth.uid());
