-- Move privileged helpers out of the exposed public schema.
-- The private schema must not be added to Supabase's exposed API schemas.
create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated;

create or replace function private.is_workspace_member(target_workspace uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select (select auth.uid()) is not null
    and exists (
      select 1
      from public.workspace_members m
      where m.workspace_id = target_workspace
        and m.user_id = (select auth.uid())
    );
$$;

create or replace function private.has_workspace_role(
  target_workspace uuid,
  allowed_roles public.workspace_role[]
)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select (select auth.uid()) is not null
    and exists (
      select 1
      from public.workspace_members m
      where m.workspace_id = target_workspace
        and m.user_id = (select auth.uid())
        and m.role = any(allowed_roles)
    );
$$;

revoke execute on function private.is_workspace_member(uuid) from public, anon;
revoke execute on function private.has_workspace_role(uuid, public.workspace_role[]) from public, anon;
grant execute on function private.is_workspace_member(uuid) to authenticated;
grant execute on function private.has_workspace_role(uuid, public.workspace_role[]) to authenticated;

-- Public wrappers are invoker functions; policies can call them without
-- exposing a SECURITY DEFINER function through the Data API.
create or replace function public.is_workspace_member(target_workspace uuid)
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$ select private.is_workspace_member(target_workspace); $$;

create or replace function public.has_workspace_role(
  target_workspace uuid,
  allowed_roles public.workspace_role[]
)
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$ select private.has_workspace_role(target_workspace, allowed_roles); $$;

revoke execute on function public.is_workspace_member(uuid) from public, anon;
revoke execute on function public.has_workspace_role(uuid, public.workspace_role[]) from public, anon;
grant execute on function public.is_workspace_member(uuid) to authenticated;
grant execute on function public.has_workspace_role(uuid, public.workspace_role[]) to authenticated;

-- The signup trigger needs elevated privileges to create the initial profile,
-- workspace, membership and free subscription. Keep its function private.
drop trigger if exists on_auth_user_created on auth.users;

create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  new_workspace uuid;
  new_name text;
begin
  new_name := coalesce(
    nullif(new.raw_user_meta_data->>'workspace_name',''),
    nullif(new.raw_user_meta_data->>'full_name','') || ' — Meu espaço',
    'Meu espaço'
  );

  insert into public.profiles(id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name',''));

  insert into public.workspaces(name, workspace_type, owner_id)
  values (new_name, 'individual', new.id)
  returning id into new_workspace;

  insert into public.workspace_members(workspace_id, user_id, role)
  values (new_workspace, new.id, 'owner');

  insert into public.subscriptions(workspace_id, plan, status)
  values (new_workspace, 'free', 'active');

  return new;
end;
$$;

revoke execute on function private.handle_new_user() from public, anon, authenticated;

create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure private.handle_new_user();

-- Remove the superseded exposed SECURITY DEFINER trigger function.
drop function if exists public.handle_new_user();
