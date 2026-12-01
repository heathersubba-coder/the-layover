-- 1) "Neighborhoods" category
alter type category add value if not exists 'Neighborhoods' after 'Places to Stay';

-- 2) Per-member switch for "new find" emails (on by default)
alter table members
  add column if not exists notify_new_posts boolean not null default true;

-- 3) Members may only change their own notification switch from the app.
--    (Previously the row policy let a signed-in member edit ANY column of their own
--    row, including invites_remaining. The app itself uses the service key for
--    invite counts, so nothing legitimate needs that.)
revoke update on table members from authenticated;
grant update (notify_new_posts) on table members to authenticated;
