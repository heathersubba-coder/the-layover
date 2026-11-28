-- Members can edit their own recommendations (and only their own).
create policy "a member can update their own recommendation"
  on recommendations for update
  to authenticated
  using (author_id = auth.uid())
  with check (author_id = auth.uid());
