-- Run against a migrated Arboris Verde database with:
-- psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f supabase/tests/security_baseline.sql
-- This suite is read-only and validates the security structure, not live user flows.

do $$
declare
  expected record;
  source_columns text[];
  target_columns text[];
  missing_rls integer;
begin
  for expected in
    select * from (values
      ('sites', 'sites_workspace_client_fkey', 'clients', 'client_id'),
      ('green_areas', 'green_areas_workspace_site_fkey', 'sites', 'site_id'),
      ('work_orders', 'work_orders_workspace_site_fkey', 'sites', 'site_id'),
      ('work_orders', 'work_orders_workspace_area_fkey', 'green_areas', 'green_area_id'),
      ('field_entries', 'field_entries_workspace_order_fkey', 'work_orders', 'work_order_id'),
      ('field_entries', 'field_entries_workspace_area_fkey', 'green_areas', 'green_area_id'),
      ('material_movements', 'material_movements_workspace_material_fkey', 'materials', 'material_id'),
      ('material_movements', 'material_movements_workspace_order_fkey', 'work_orders', 'work_order_id'),
      ('attachments', 'attachments_workspace_order_fkey', 'work_orders', 'work_order_id'),
      ('attachments', 'attachments_workspace_area_fkey', 'green_areas', 'green_area_id'),
      ('maintenance_routines', 'maintenance_routines_workspace_area_fkey', 'green_areas', 'green_area_id')
    ) as relations(source_table, constraint_name, target_table, target_id_column)
  loop
    select array_agg(a.attname::text order by k.ordinality)
      into source_columns
    from pg_constraint c
    cross join lateral unnest(c.conkey) with ordinality as k(attnum, ordinality)
    join pg_attribute a on a.attrelid = c.conrelid and a.attnum = k.attnum
    where c.contype = 'f'
      and c.conrelid = format('public.%I', expected.source_table)::regclass
      and c.conname = expected.constraint_name;

    select array_agg(a.attname::text order by k.ordinality)
      into target_columns
    from pg_constraint c
    cross join lateral unnest(c.confkey) with ordinality as k(attnum, ordinality)
    join pg_attribute a on a.attrelid = c.confrelid and a.attnum = k.attnum
    where c.contype = 'f'
      and c.conrelid = format('public.%I', expected.source_table)::regclass
      and c.conname = expected.constraint_name;

    if source_columns is distinct from array['workspace_id', expected.target_id_column]
       or target_columns is distinct from array['workspace_id', 'id'] then
      raise exception 'Tenant FK mismatch: %.%', expected.source_table, expected.constraint_name;
    end if;
  end loop;

  select count(*) into missing_rls
  from pg_class c
  join pg_namespace n on n.oid = c.relnamespace
  where n.nspname = 'public'
    and c.relkind in ('r', 'p')
    and not c.relrowsecurity;

  if missing_rls > 0 then
    raise exception 'RLS is disabled on % public table(s)', missing_rls;
  end if;

  if exists (
    select 1
    from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public'
      and has_function_privilege('anon', p.oid, 'EXECUTE')
  ) then
    raise exception 'At least one public-schema function remains executable by anon';
  end if;

  if (
    select count(*) from pg_trigger
    where not tgisinternal
      and tgfoid = 'public.set_updated_at()'::regprocedure
  ) < 8 then
    raise exception 'Expected updated_at triggers are missing';
  end if;

  if exists (
    select 1
    from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public'
      and p.prosecdef
  ) then
    raise exception 'SECURITY DEFINER function found in exposed public schema';
  end if;

  if not exists (
    select 1 from storage.buckets
    where id = 'verdeos-files' and public = false
      and file_size_limit <= 10485760
  ) then
    raise exception 'Private Arboris Verde Storage bucket is missing or has an unexpected size limit';
  end if;

  if (
    select count(*) from pg_policies
    where schemaname = 'storage'
      and tablename = 'objects'
      and policyname in (
        'Arboris Verde workspace files read',
        'Arboris Verde workspace files upload',
        'Arboris Verde workspace files update',
        'Arboris Verde workspace files delete'
      )
      and 'authenticated'::name = any(roles)
  ) <> 4 then
    raise exception 'Expected four authenticated workspace-scoped Storage policies';
  end if;

  if not exists (select 1 from pg_trigger where tgrelid = 'public.workspaces'::regclass and tgname = 'prevent_workspace_owner_change' and not tgisinternal)
     or not exists (select 1 from pg_trigger where tgrelid = 'public.workspace_members'::regclass and tgname = 'prevent_primary_owner_membership_change' and not tgisinternal) then
    raise exception 'Primary workspace owner protections are missing';
  end if;

  if exists (
    select 1
    from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'private'
      and p.proname in ('has_workspace_role', 'is_workspace_member')
      and (not p.prosecdef or position('auth.uid()' in pg_get_functiondef(p.oid)) = 0)
  ) then
    raise exception 'Private workspace authorization helper is missing SECURITY DEFINER or auth.uid() guard';
  end if;
end;
$$;

select 'Arboris Verde security baseline: PASS' as result;
