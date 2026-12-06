-- Transactional tenant-isolation smoke test.
-- Safe to run on a migrated database: all synthetic users and rows are rolled back.
begin;

insert into auth.users (
  id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_user_meta_data, created_at, updated_at
) values
(
  'a1000000-0000-4000-8000-000000000001',
  'authenticated', 'authenticated', 'verdeos-rls-a@example.invalid', '',
  now(), '{"full_name":"RLS Test A","workspace_name":"RLS Workspace A","workspace_type":"company"}'::jsonb,
  now(), now()
),
(
  'b2000000-0000-4000-8000-000000000002',
  'authenticated', 'authenticated', 'verdeos-rls-b@example.invalid', '',
  now(), '{"full_name":"RLS Test B","workspace_name":"RLS Workspace B","workspace_type":"club"}'::jsonb,
  now(), now()
);

do $$
begin
  if not exists (select 1 from public.workspaces where owner_id='a1000000-0000-4000-8000-000000000001'::uuid and workspace_type='company') then
    raise exception 'Signup trigger did not preserve company workspace_type';
  end if;
  if not exists (select 1 from public.workspaces where owner_id='b2000000-0000-4000-8000-000000000002'::uuid and workspace_type='club') then
    raise exception 'Signup trigger did not preserve club workspace_type';
  end if;
  if not exists (select 1 from public.workspace_members where user_id='a1000000-0000-4000-8000-000000000001'::uuid and role='owner')
     or not exists (select 1 from public.workspace_members where user_id='b2000000-0000-4000-8000-000000000002'::uuid and role='owner') then
    raise exception 'Signup trigger did not assign owner membership';
  end if;
end;
$$;

select set_config('verdeos.test.workspace_a',
  (select id::text from public.workspaces where owner_id='a1000000-0000-4000-8000-000000000001'::uuid), true);
select set_config('verdeos.test.workspace_b',
  (select id::text from public.workspaces where owner_id='b2000000-0000-4000-8000-000000000002'::uuid), true);

insert into public.clients (workspace_id, name)
select id, case owner_id
  when 'a1000000-0000-4000-8000-000000000001'::uuid then 'RLS Client A'
  else 'RLS Client B'
end
from public.workspaces
where owner_id in ('a1000000-0000-4000-8000-000000000001'::uuid,'b2000000-0000-4000-8000-000000000002'::uuid);

insert into storage.objects (bucket_id, name, owner, owner_id, metadata)
select 'verdeos-files', w.id::text || '/rls-test.txt', u.id, u.id::text, '{}'::jsonb
from public.workspaces w
join auth.users u on u.id=w.owner_id
where u.id in ('a1000000-0000-4000-8000-000000000001'::uuid,'b2000000-0000-4000-8000-000000000002'::uuid);

update public.workspace_members set role='viewer'
where user_id='b2000000-0000-4000-8000-000000000002'::uuid;

set local role authenticated;

do $$
declare
  workspace_a uuid := current_setting('verdeos.test.workspace_a')::uuid;
  workspace_b uuid := current_setting('verdeos.test.workspace_b')::uuid;
  visible_rows integer;
begin
  perform set_config('request.jwt.claim.sub', 'a1000000-0000-4000-8000-000000000001', true);

  select count(*) into visible_rows from public.clients;
  if visible_rows <> 1 then raise exception 'Tenant isolation failed for user A: expected 1 client, got %', visible_rows; end if;
  if exists (select 1 from public.clients where name='RLS Client B') then raise exception 'User A can read workspace B'; end if;
  insert into public.clients (workspace_id,name) values (workspace_a,'RLS Owner Insert');

  begin
    insert into public.clients (workspace_id,name) values (workspace_b,'RLS Forbidden Insert');
    raise exception 'Cross-workspace client insert unexpectedly succeeded';
  exception when insufficient_privilege then null;
  end;

  begin
    update public.clients set workspace_id=workspace_b where name='RLS Client A';
    raise exception 'workspace_id mutation unexpectedly succeeded';
  exception when insufficient_privilege then null;
  end;

  select count(*) into visible_rows from storage.objects where bucket_id='verdeos-files';
  if visible_rows <> 1 then raise exception 'Storage isolation failed for user A: expected 1 object, got %', visible_rows; end if;

  begin
    insert into storage.objects (bucket_id,name,owner,owner_id,metadata)
    values ('verdeos-files',workspace_b::text || '/forbidden.txt',
      'a1000000-0000-4000-8000-000000000001'::uuid,
      'a1000000-0000-4000-8000-000000000001','{}'::jsonb);
    raise exception 'Cross-workspace Storage upload unexpectedly succeeded';
  exception when insufficient_privilege then null;
  end;

  perform set_config('request.jwt.claim.sub', 'b2000000-0000-4000-8000-000000000002', true);
  select count(*) into visible_rows from public.clients;
  if visible_rows <> 1 then raise exception 'Tenant isolation failed for user B: expected 1 client, got %', visible_rows; end if;
  if exists (select 1 from public.clients where name='RLS Client A') then raise exception 'User B can read workspace A'; end if;

  select count(*) into visible_rows from storage.objects where bucket_id='verdeos-files';
  if visible_rows <> 1 then raise exception 'Storage isolation failed for user B: expected 1 object, got %', visible_rows; end if;

  begin
    insert into public.clients (workspace_id,name) values (workspace_b,'RLS Viewer Forbidden Insert');
    raise exception 'Viewer unexpectedly inserted a client';
  exception when insufficient_privilege then null;
  end;

  begin
    insert into storage.objects (bucket_id,name,owner,owner_id,metadata)
    values ('verdeos-files',workspace_b::text || '/viewer-forbidden.txt',
      'b2000000-0000-4000-8000-000000000002'::uuid,
      'b2000000-0000-4000-8000-000000000002','{}'::jsonb);
    raise exception 'Viewer unexpectedly uploaded a Storage object';
  exception when insufficient_privilege then null;
  end;
end;
$$;

rollback;
select 'VerdeOS tenant and Storage isolation transaction test: PASS (all fixtures rolled back)' as result;
