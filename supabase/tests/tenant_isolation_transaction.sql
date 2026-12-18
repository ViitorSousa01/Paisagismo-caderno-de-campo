-- Transactional tenant-isolation and ownership-invariant smoke test.
-- All synthetic identities, memberships, clients and objects are rolled back.
begin;
insert into auth.users (id,aud,role,email,encrypted_password,email_confirmed_at,raw_user_meta_data,created_at,updated_at) values
('a1000000-0000-4000-8000-000000000001','authenticated','authenticated','arboris-verde-rls-a@example.invalid','',now(),'{"full_name":"RLS Test A","workspace_name":"RLS Workspace A","workspace_type":"company"}'::jsonb,now(),now()),
('b2000000-0000-4000-8000-000000000002','authenticated','authenticated','arboris-verde-rls-b@example.invalid','',now(),'{"full_name":"RLS Test B","workspace_name":"RLS Workspace B","workspace_type":"club"}'::jsonb,now(),now()),
('c3000000-0000-4000-8000-000000000003','authenticated','authenticated','arboris-verde-rls-c@example.invalid','',now(),'{"full_name":"RLS Test C","workspace_name":"RLS Workspace C","workspace_type":"individual"}'::jsonb,now(),now());
do $$ begin
 if not exists(select 1 from public.workspaces where owner_id='a1000000-0000-4000-8000-000000000001'::uuid and workspace_type='company') then raise exception 'Signup trigger did not preserve company workspace_type'; end if;
 if not exists(select 1 from public.workspaces where owner_id='b2000000-0000-4000-8000-000000000002'::uuid and workspace_type='club') then raise exception 'Signup trigger did not preserve club workspace_type'; end if;
 if not exists(select 1 from public.workspace_members where user_id='a1000000-0000-4000-8000-000000000001'::uuid and role='owner') or not exists(select 1 from public.workspace_members where user_id='b2000000-0000-4000-8000-000000000002'::uuid and role='owner') then raise exception 'Signup trigger did not assign owner membership'; end if;
end $$;
select set_config('arboris_verde.test.workspace_a',(select id::text from public.workspaces where owner_id='a1000000-0000-4000-8000-000000000001'::uuid),true);
select set_config('arboris_verde.test.workspace_b',(select id::text from public.workspaces where owner_id='b2000000-0000-4000-8000-000000000002'::uuid),true);
insert into public.workspace_members(workspace_id,user_id,role,invited_by) select id,'c3000000-0000-4000-8000-000000000003'::uuid,'viewer','b2000000-0000-4000-8000-000000000002'::uuid from public.workspaces where owner_id='b2000000-0000-4000-8000-000000000002'::uuid;
insert into public.clients(workspace_id,name) select id,case owner_id when 'a1000000-0000-4000-8000-000000000001'::uuid then 'RLS Client A' else 'RLS Client B' end from public.workspaces where owner_id in ('a1000000-0000-4000-8000-000000000001'::uuid,'b2000000-0000-4000-8000-000000000002'::uuid);
insert into storage.objects(bucket_id,name,owner,owner_id,metadata) select 'verdeos-files',w.id::text||'/rls-test.txt',u.id,u.id::text,'{}'::jsonb from public.workspaces w join auth.users u on u.id=w.owner_id where u.id in ('a1000000-0000-4000-8000-000000000001'::uuid,'b2000000-0000-4000-8000-000000000002'::uuid);
set local role authenticated;
do $$
declare wa uuid:=current_setting('arboris_verde.test.workspace_a')::uuid; wb uuid:=current_setting('arboris_verde.test.workspace_b')::uuid; n integer;
begin
 perform set_config('request.jwt.claim.sub','a1000000-0000-4000-8000-000000000001',true);
 select count(*) into n from public.clients; if n<>1 then raise exception 'User A should see one client, got %',n; end if;
 if exists(select 1 from public.clients where name='RLS Client B') then raise exception 'User A can read workspace B'; end if;
 insert into public.clients(workspace_id,name) values(wa,'RLS Owner Insert');
 begin insert into public.clients(workspace_id,name) values(wb,'RLS Forbidden Insert'); raise exception 'Cross-workspace insert succeeded'; exception when sqlstate '42501' then null; end;
 begin update public.clients set workspace_id=wb where name='RLS Client A'; raise exception 'workspace_id mutation succeeded'; exception when sqlstate '42501' then null; end;
 begin update public.workspaces set owner_id='b2000000-0000-4000-8000-000000000002'::uuid where id=wa; raise exception 'owner transfer succeeded'; exception when sqlstate '42501' then null; end;
 begin delete from public.workspace_members where workspace_id=wa and user_id='a1000000-0000-4000-8000-000000000001'::uuid; raise exception 'primary owner membership deletion succeeded'; exception when sqlstate '42501' then null; end;
 begin update public.workspace_members set role='admin' where workspace_id=wa and user_id='a1000000-0000-4000-8000-000000000001'::uuid; raise exception 'primary owner demotion succeeded'; exception when sqlstate '42501' then null; end;
 select count(*) into n from storage.objects where bucket_id='verdeos-files'; if n<>1 then raise exception 'User A should see one Storage object, got %',n; end if;
 begin insert into storage.objects(bucket_id,name,owner,owner_id,metadata) values('verdeos-files',wb::text||'/forbidden.txt','a1000000-0000-4000-8000-000000000001'::uuid,'a1000000-0000-4000-8000-000000000001','{}'::jsonb); raise exception 'Cross-workspace Storage upload succeeded'; exception when sqlstate '42501' then null; end;
 delete from public.workspaces where id=wa;
 perform set_config('request.jwt.claim.sub','c3000000-0000-4000-8000-000000000003',true);
 select count(*) into n from public.clients; if n<>1 then raise exception 'Viewer should see one shared client, got %',n; end if;
 if exists(select 1 from public.clients where name='RLS Client A') then raise exception 'Viewer can read workspace A'; end if;
 select count(*) into n from storage.objects where bucket_id='verdeos-files'; if n<>1 then raise exception 'Viewer should see one Storage object, got %',n; end if;
 begin insert into public.clients(workspace_id,name) values(wb,'RLS Viewer Forbidden Insert'); raise exception 'Viewer inserted a client'; exception when sqlstate '42501' then null; end;
 begin insert into storage.objects(bucket_id,name,owner,owner_id,metadata) values('verdeos-files',wb::text||'/viewer-forbidden.txt','c3000000-0000-4000-8000-000000000003'::uuid,'c3000000-0000-4000-8000-000000000003','{}'::jsonb); raise exception 'Viewer uploaded a Storage object'; exception when sqlstate '42501' then null; end;
end $$;
rollback;
select 'Arboris Verde tenant, ownership and Storage isolation test: PASS (all fixtures rolled back)' as result;
