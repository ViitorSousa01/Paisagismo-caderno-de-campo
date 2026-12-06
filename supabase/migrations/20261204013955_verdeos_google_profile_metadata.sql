create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  new_workspace uuid;
  new_name text;
  profile_name text;
  new_workspace_type text;
begin
  profile_name := coalesce(
    nullif(new.raw_user_meta_data->>'full_name',''),
    nullif(new.raw_user_meta_data->>'name',''),
    ''
  );
  new_name := coalesce(
    nullif(new.raw_user_meta_data->>'workspace_name',''),
    nullif(profile_name,'') || ' — Meu espaço',
    'Meu espaço'
  );
  new_workspace_type := case
    when new.raw_user_meta_data->>'workspace_type' in ('individual','company','condominium','club')
      then new.raw_user_meta_data->>'workspace_type'
    else 'individual'
  end;

  insert into public.profiles(id, full_name)
  values (new.id, profile_name);

  insert into public.workspaces(name, workspace_type, owner_id)
  values (new_name, new_workspace_type, new.id)
  returning id into new_workspace;

  insert into public.workspace_members(workspace_id, user_id, role)
  values (new_workspace, new.id, 'owner');

  insert into public.subscriptions(workspace_id, plan, status)
  values (new_workspace, 'free', 'active');

  return new;
end;
$$;

revoke execute on function private.handle_new_user() from public, anon, authenticated;
