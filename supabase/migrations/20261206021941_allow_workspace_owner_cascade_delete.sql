begin;
create or replace function private.prevent_primary_owner_membership_change() returns trigger language plpgsql set search_path=''
as $function$
declare primary_owner uuid;
begin
 if pg_trigger_depth()>1 then if tg_op='DELETE' then return old; end if; return new; end if;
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
commit;