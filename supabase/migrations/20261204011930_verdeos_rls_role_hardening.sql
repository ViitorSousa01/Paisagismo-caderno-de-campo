-- Tighten write permissions by role. Run after 0001_initial_schema.sql.
drop policy if exists "admins manage members" on public.workspace_members;
create policy "workspace owners manage members" on public.workspace_members
  for all to authenticated
  using (public.has_workspace_role(workspace_id, array['owner']::public.workspace_role[]))
  with check (public.has_workspace_role(workspace_id, array['owner']::public.workspace_role[]));

drop policy if exists "clients workspace access" on public.clients;
create policy "clients read" on public.clients for select to authenticated
  using (public.is_workspace_member(workspace_id));
create policy "clients insert" on public.clients for insert to authenticated
  with check (public.has_workspace_role(workspace_id, array['owner','admin','supervisor','worker']::public.workspace_role[]));
create policy "clients update" on public.clients for update to authenticated
  using (public.has_workspace_role(workspace_id, array['owner','admin','supervisor','worker']::public.workspace_role[]))
  with check (public.has_workspace_role(workspace_id, array['owner','admin','supervisor','worker']::public.workspace_role[]));
create policy "clients delete" on public.clients for delete to authenticated
  using (public.has_workspace_role(workspace_id, array['owner','admin','supervisor']::public.workspace_role[]));

drop policy if exists "sites workspace access" on public.sites;
create policy "sites read" on public.sites for select to authenticated
  using (public.is_workspace_member(workspace_id));
create policy "sites insert" on public.sites for insert to authenticated
  with check (public.has_workspace_role(workspace_id, array['owner','admin','supervisor','worker']::public.workspace_role[]));
create policy "sites update" on public.sites for update to authenticated
  using (public.has_workspace_role(workspace_id, array['owner','admin','supervisor','worker']::public.workspace_role[]))
  with check (public.has_workspace_role(workspace_id, array['owner','admin','supervisor','worker']::public.workspace_role[]));
create policy "sites delete" on public.sites for delete to authenticated
  using (public.has_workspace_role(workspace_id, array['owner','admin','supervisor']::public.workspace_role[]));

drop policy if exists "areas workspace access" on public.green_areas;
create policy "areas read" on public.green_areas for select to authenticated
  using (public.is_workspace_member(workspace_id));
create policy "areas insert" on public.green_areas for insert to authenticated
  with check (public.has_workspace_role(workspace_id, array['owner','admin','supervisor','worker']::public.workspace_role[]));
create policy "areas update" on public.green_areas for update to authenticated
  using (public.has_workspace_role(workspace_id, array['owner','admin','supervisor','worker']::public.workspace_role[]))
  with check (public.has_workspace_role(workspace_id, array['owner','admin','supervisor','worker']::public.workspace_role[]));
create policy "areas delete" on public.green_areas for delete to authenticated
  using (public.has_workspace_role(workspace_id, array['owner','admin','supervisor']::public.workspace_role[]));

drop policy if exists "orders workspace access" on public.work_orders;
create policy "orders read" on public.work_orders for select to authenticated
  using (public.is_workspace_member(workspace_id));
create policy "orders insert" on public.work_orders for insert to authenticated
  with check (public.has_workspace_role(workspace_id, array['owner','admin','supervisor']::public.workspace_role[]));
create policy "orders update" on public.work_orders for update to authenticated
  using (
    public.has_workspace_role(workspace_id, array['owner','admin','supervisor']::public.workspace_role[])
    or (public.has_workspace_role(workspace_id, array['worker']::public.workspace_role[]) and assigned_to = auth.uid())
  )
  with check (
    public.has_workspace_role(workspace_id, array['owner','admin','supervisor']::public.workspace_role[])
    or (public.has_workspace_role(workspace_id, array['worker']::public.workspace_role[]) and assigned_to = auth.uid())
  );
create policy "orders delete" on public.work_orders for delete to authenticated
  using (public.has_workspace_role(workspace_id, array['owner','admin','supervisor']::public.workspace_role[]));

drop policy if exists "field entries workspace access" on public.field_entries;
create policy "field entries read" on public.field_entries for select to authenticated
  using (public.is_workspace_member(workspace_id));
create policy "field entries insert" on public.field_entries for insert to authenticated
  with check (
    public.has_workspace_role(workspace_id, array['owner','admin','supervisor','worker']::public.workspace_role[])
    and author_id = auth.uid()
  );
create policy "field entries update" on public.field_entries for update to authenticated
  using (
    author_id = auth.uid()
    or public.has_workspace_role(workspace_id, array['owner','admin','supervisor']::public.workspace_role[])
  )
  with check (
    author_id = auth.uid()
    or public.has_workspace_role(workspace_id, array['owner','admin','supervisor']::public.workspace_role[])
  );
create policy "field entries delete" on public.field_entries for delete to authenticated
  using (
    author_id = auth.uid()
    or public.has_workspace_role(workspace_id, array['owner','admin','supervisor']::public.workspace_role[])
  );

drop policy if exists "materials workspace access" on public.materials;
create policy "materials read" on public.materials for select to authenticated
  using (public.is_workspace_member(workspace_id));
create policy "materials insert" on public.materials for insert to authenticated
  with check (public.has_workspace_role(workspace_id, array['owner','admin','supervisor']::public.workspace_role[]));
create policy "materials update" on public.materials for update to authenticated
  using (public.has_workspace_role(workspace_id, array['owner','admin','supervisor']::public.workspace_role[]))
  with check (public.has_workspace_role(workspace_id, array['owner','admin','supervisor']::public.workspace_role[]));
create policy "materials delete" on public.materials for delete to authenticated
  using (public.has_workspace_role(workspace_id, array['owner','admin']::public.workspace_role[]));

drop policy if exists "material movements workspace access" on public.material_movements;
create policy "material movements read" on public.material_movements for select to authenticated
  using (public.is_workspace_member(workspace_id));
create policy "material movements insert" on public.material_movements for insert to authenticated
  with check (
    public.has_workspace_role(workspace_id, array['owner','admin','supervisor','worker']::public.workspace_role[])
    and created_by = auth.uid()
  );

drop policy if exists "attachments workspace access" on public.attachments;
create policy "attachments read" on public.attachments for select to authenticated
  using (public.is_workspace_member(workspace_id));
create policy "attachments insert" on public.attachments for insert to authenticated
  with check (
    public.has_workspace_role(workspace_id, array['owner','admin','supervisor','worker']::public.workspace_role[])
    and created_by = auth.uid()
  );
create policy "attachments update" on public.attachments for update to authenticated
  using (
    created_by = auth.uid()
    or public.has_workspace_role(workspace_id, array['owner','admin','supervisor']::public.workspace_role[])
  )
  with check (
    created_by = auth.uid()
    or public.has_workspace_role(workspace_id, array['owner','admin','supervisor']::public.workspace_role[])
  );
create policy "attachments delete" on public.attachments for delete to authenticated
  using (
    created_by = auth.uid()
    or public.has_workspace_role(workspace_id, array['owner','admin','supervisor']::public.workspace_role[])
  );

-- Subscription changes are server-side only; clients can read their current plan.
