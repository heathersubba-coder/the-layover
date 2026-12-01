-- "Edited" marker: set automatically whenever an entry is changed.
alter table recommendations
  add column if not exists edited_at timestamptz;

create or replace function set_edited_at() returns trigger as $$
begin
  new.edited_at := now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists recommendations_set_edited_at on recommendations;
create trigger recommendations_set_edited_at
  before update on recommendations
  for each row
  execute function set_edited_at();

-- Members can change only the fields the app lets them edit. This also means nobody can
-- alter an entry's posted date, its author, or the "edited" marker by calling the database directly.
revoke update on table recommendations from authenticated;
grant update (category, name, note, verdict, url, photo_path) on table recommendations to authenticated;
