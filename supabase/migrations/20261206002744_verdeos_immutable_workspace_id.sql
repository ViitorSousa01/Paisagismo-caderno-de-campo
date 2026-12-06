begin;

create or replace function private.prevent_workspace_id_change()
returns trigger
language plpgsql
set search_path = ''
as $function$
begin
  if new.workspace_id is distinct from old.workspace_id then
    raise exception using
      errcode = '42501',
      message = 'workspace_id is immutable';
  end if;

  return new;
end;
$function$;

revoke all on function private.prevent_workspace_id_change() from public, anon, authenticated;

create trigger prevent_workspace_id_change
before update of workspace_id on public.workspace_members
for each row execute function private.prevent_workspace_id_change();

create trigger prevent_workspace_id_change
before update of workspace_id on public.clients
for each row execute function private.prevent_workspace_id_change();

create trigger prevent_workspace_id_change
before update of workspace_id on public.sites
for each row execute function private.prevent_workspace_id_change();

create trigger prevent_workspace_id_change
before update of workspace_id on public.green_areas
for each row execute function private.prevent_workspace_id_change();

create trigger prevent_workspace_id_change
before update of workspace_id on public.work_orders
for each row execute function private.prevent_workspace_id_change();

create trigger prevent_workspace_id_change
before update of workspace_id on public.field_entries
for each row execute function private.prevent_workspace_id_change();

create trigger prevent_workspace_id_change
before update of workspace_id on public.materials
for each row execute function private.prevent_workspace_id_change();

create trigger prevent_workspace_id_change
before update of workspace_id on public.material_movements
for each row execute function private.prevent_workspace_id_change();

create trigger prevent_workspace_id_change
before update of workspace_id on public.attachments
for each row execute function private.prevent_workspace_id_change();

create trigger prevent_workspace_id_change
before update of workspace_id on public.subscriptions
for each row execute function private.prevent_workspace_id_change();

create trigger prevent_workspace_id_change
before update of workspace_id on public.maintenance_routines
for each row execute function private.prevent_workspace_id_change();

create trigger prevent_workspace_id_change
before update of workspace_id on public.quotes
for each row execute function private.prevent_workspace_id_change();

commit;
