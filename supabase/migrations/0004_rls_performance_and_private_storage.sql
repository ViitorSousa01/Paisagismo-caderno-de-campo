-- RLS query-plan improvements and private workspace media bucket.
drop policy if exists "profiles read self" on public.profiles;
create policy "profiles read self" on public.profiles for select to authenticated
using (id = (select auth.uid()));
drop policy if exists "profiles insert self" on public.profiles;
create policy "profiles insert self" on public.profiles for insert to authenticated
with check (id = (select auth.uid()));
drop policy if exists "profiles update self" on public.profiles;
create policy "profiles update self" on public.profiles for update to authenticated
using (id = (select auth.uid())) with check (id = (select auth.uid()));

drop policy if exists "workspace owners create" on public.workspaces;
create policy "workspace owners create" on public.workspaces for insert to authenticated
with check (owner_id = (select auth.uid()));

drop policy if exists "orders update" on public.work_orders;
create policy "orders update" on public.work_orders for update to authenticated
using (
  public.has_workspace_role(workspace_id, array['owner','admin','supervisor']::public.workspace_role[])
  or (
    public.has_workspace_role(workspace_id, array['worker']::public.workspace_role[])
    and assigned_to = (select auth.uid())
  )
)
with check (
  public.has_workspace_role(workspace_id, array['owner','admin','supervisor']::public.workspace_role[])
  or (
    public.has_workspace_role(workspace_id, array['worker']::public.workspace_role[])
    and assigned_to = (select auth.uid())
  )
);

drop policy if exists "field entries insert" on public.field_entries;
create policy "field entries insert" on public.field_entries for insert to authenticated
with check (
  public.has_workspace_role(workspace_id, array['owner','admin','supervisor','worker']::public.workspace_role[])
  and author_id = (select auth.uid())
);
drop policy if exists "field entries update" on public.field_entries;
create policy "field entries update" on public.field_entries for update to authenticated
using (
  author_id = (select auth.uid())
  or public.has_workspace_role(workspace_id, array['owner','admin','supervisor']::public.workspace_role[])
)
with check (
  author_id = (select auth.uid())
  or public.has_workspace_role(workspace_id, array['owner','admin','supervisor']::public.workspace_role[])
);
drop policy if exists "field entries delete" on public.field_entries;
create policy "field entries delete" on public.field_entries for delete to authenticated
using (
  author_id = (select auth.uid())
  or public.has_workspace_role(workspace_id, array['owner','admin','supervisor']::public.workspace_role[])
);

drop policy if exists "material movements insert" on public.material_movements;
create policy "material movements insert" on public.material_movements for insert to authenticated
with check (
  public.has_workspace_role(workspace_id, array['owner','admin','supervisor','worker']::public.workspace_role[])
  and created_by = (select auth.uid())
);

drop policy if exists "attachments insert" on public.attachments;
create policy "attachments insert" on public.attachments for insert to authenticated
with check (
  public.has_workspace_role(workspace_id, array['owner','admin','supervisor','worker']::public.workspace_role[])
  and created_by = (select auth.uid())
);
drop policy if exists "attachments update" on public.attachments;
create policy "attachments update" on public.attachments for update to authenticated
using (
  created_by = (select auth.uid())
  or public.has_workspace_role(workspace_id, array['owner','admin','supervisor']::public.workspace_role[])
)
with check (
  created_by = (select auth.uid())
  or public.has_workspace_role(workspace_id, array['owner','admin','supervisor']::public.workspace_role[])
);
drop policy if exists "attachments delete" on public.attachments;
create policy "attachments delete" on public.attachments for delete to authenticated
using (
  created_by = (select auth.uid())
  or public.has_workspace_role(workspace_id, array['owner','admin','supervisor']::public.workspace_role[])
);

-- Avoid duplicate permissive SELECT policies on workspace_members.
drop policy if exists "workspace owners manage members" on public.workspace_members;
create policy "workspace owners insert members" on public.workspace_members for insert to authenticated
with check (public.has_workspace_role(workspace_id, array['owner']::public.workspace_role[]));
create policy "workspace owners update members" on public.workspace_members for update to authenticated
using (public.has_workspace_role(workspace_id, array['owner']::public.workspace_role[]))
with check (public.has_workspace_role(workspace_id, array['owner']::public.workspace_role[]));
create policy "workspace owners delete members" on public.workspace_members for delete to authenticated
using (public.has_workspace_role(workspace_id, array['owner']::public.workspace_role[]));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'verdeos-files',
  'verdeos-files',
  false,
  10485760,
  array['image/jpeg','image/png','image/webp','application/pdf']
)
on conflict (id) do update
set public = false,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "VerdeOS workspace files read" on storage.objects;
create policy "VerdeOS workspace files read" on storage.objects
for select to authenticated
using (
  bucket_id = 'verdeos-files'
  and private.is_workspace_member((storage.foldername(name))[1]::uuid)
);

drop policy if exists "VerdeOS workspace files upload" on storage.objects;
create policy "VerdeOS workspace files upload" on storage.objects
for insert to authenticated
with check (
  bucket_id = 'verdeos-files'
  and private.has_workspace_role(
    (storage.foldername(name))[1]::uuid,
    array['owner','admin','supervisor','worker']::public.workspace_role[]
  )
);

drop policy if exists "VerdeOS workspace files update" on storage.objects;
create policy "VerdeOS workspace files update" on storage.objects
for update to authenticated
using (
  bucket_id = 'verdeos-files'
  and private.has_workspace_role(
    (storage.foldername(name))[1]::uuid,
    array['owner','admin','supervisor']::public.workspace_role[]
  )
)
with check (
  bucket_id = 'verdeos-files'
  and private.has_workspace_role(
    (storage.foldername(name))[1]::uuid,
    array['owner','admin','supervisor']::public.workspace_role[]
  )
);

drop policy if exists "VerdeOS workspace files delete" on storage.objects;
create policy "VerdeOS workspace files delete" on storage.objects
for delete to authenticated
using (
  bucket_id = 'verdeos-files'
  and private.has_workspace_role(
    (storage.foldername(name))[1]::uuid,
    array['owner','admin','supervisor']::public.workspace_role[]
  )
);
