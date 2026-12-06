begin;
create or replace function private.prevent_workspace_owner_change() returns trigger language plpgsql set search_path=''
as $function$ begin
 if new.owner_id is distinct from old.owner_id then raise exception using errcode='42501',message='workspace owner transfer requires a dedicated workflow'; end if;
 return new;
end; $function$;
revoke all on function private.prevent_workspace_owner_change() from public,anon,authenticated;
drop trigger if exists prevent_workspace_owner_change on public.workspaces;
create trigger prevent_workspace_owner_change before update of owner_id on public.workspaces for each row execute function private.prevent_workspace_owner_change();
create or replace function private.prevent_primary_owner_membership_change() returns trigger language plpgsql set search_path=''
as $function$
declare primary_owner uuid;
begin
 select w.owner_id into primary_owner from public.workspaces w where w.id=old.workspace_id;
 if primary_owner is null then if tg_op='DELETE' then return old; end if; return new; end if;
 if tg_op='DELETE' then
  if old.user_id=primary_owner and old.role='owner' then raise exception using errcode='42501',message='the primary workspace owner membership cannot be deleted'; end if;
  return old;
 end if;
 if old.user_id=primary_owner and old.role='owner' and (new.user_id is distinct from old.user_id or new.role<>'owner') then
  raise exception using errcode='42501',message='the primary workspace owner membership cannot be reassigned or demoted';
 end if;
 return new;
end; $function$;
revoke all on function private.prevent_primary_owner_membership_change() from public,anon,authenticated;
drop trigger if exists prevent_primary_owner_membership_change on public.workspace_members;
create trigger prevent_primary_owner_membership_change before update or delete on public.workspace_members for each row execute function private.prevent_primary_owner_membership_change();
commit;