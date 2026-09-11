-- The Layover — initial schema
-- Members, invites (the vouch chain), and recommendations ("entries" in The Book).
--
-- Safe to re-run: drops anything from a previous partial run first. Fine for
-- a fresh project with no real data yet — do not run this against a project
-- that already has live members/recommendations you want to keep.

drop trigger if exists recommendations_grant_earned_invites on recommendations;
drop function if exists grant_earned_invites();
drop table if exists recommendations;
drop table if exists invites;
drop table if exists members;
drop type if exists category;
drop type if exists verdict;
drop type if exists invite_status;

create extension if not exists "pgcrypto";

create type category as enum ('Eating', 'Shopping', 'Culture', 'Adventure', 'Off the Beaten Path');
create type verdict as enum ('cantmiss', 'iftime', 'skip');
create type invite_status as enum ('pending', 'accepted');

-- ---------------------------------------------------------------------------
-- members
-- ---------------------------------------------------------------------------
create table members (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null,
  email text not null,
  invited_by uuid references members (id),
  invites_remaining int not null default 2,
  member_number int generated always as identity,
  joined_at timestamptz not null default now()
);

alter table members enable row level security;

create policy "members are readable by any authenticated member"
  on members for select
  to authenticated
  using (true);

create policy "a member can update their own row"
  on members for update
  to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

-- ---------------------------------------------------------------------------
-- invites
-- Redemption happens before the invitee has an account, so all reads/writes
-- go through server-side Route Handlers using the service role key — no
-- client-facing RLS policies are needed (RLS defaults to deny-all here).
-- ---------------------------------------------------------------------------
create table invites (
  id uuid primary key default gen_random_uuid(),
  -- hex, not base64url: Postgres's built-in encode() has no base64url format
  code text not null unique default encode(gen_random_bytes(12), 'hex'),
  inviter_id uuid not null references members (id),
  invitee_name text,
  invitee_email text not null,
  status invite_status not null default 'pending',
  created_at timestamptz not null default now(),
  accepted_at timestamptz
);

alter table invites enable row level security;

-- ---------------------------------------------------------------------------
-- recommendations ("entries")
-- ---------------------------------------------------------------------------
create table recommendations (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references members (id),
  city text not null,
  lat double precision,
  lng double precision,
  category category not null,
  name text not null,
  note text not null default '',
  verdict verdict not null,
  created_at timestamptz not null default now()
);

alter table recommendations enable row level security;

create policy "recommendations are readable by any authenticated member"
  on recommendations for select
  to authenticated
  using (true);

create policy "a member can only insert their own recommendation"
  on recommendations for insert
  to authenticated
  with check (author_id = auth.uid());

-- ---------------------------------------------------------------------------
-- earned invites: +3 invites for every 10 recommendations a member adds
-- ---------------------------------------------------------------------------
create function grant_earned_invites() returns trigger as $$
declare
  total_recs int;
begin
  select count(*) into total_recs from recommendations where author_id = new.author_id;

  if total_recs % 10 = 0 then
    update members set invites_remaining = invites_remaining + 3 where id = new.author_id;
  end if;

  return new;
end;
$$ language plpgsql security definer;

create trigger recommendations_grant_earned_invites
  after insert on recommendations
  for each row
  execute function grant_earned_invites();
