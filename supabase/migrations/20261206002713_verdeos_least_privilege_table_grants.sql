begin;

-- Remove every explicit table privilege from API roles, then grant only
-- the four row-level operations that PostgREST needs. RLS remains mandatory.
revoke all on all tables in schema public from anon, authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;

-- Supabase's existing default ACLs for objects created by postgres were
-- broader than the application migration. Correct future table defaults too.
alter default privileges for role postgres in schema public
  revoke all on tables from anon, authenticated;

alter default privileges for role postgres in schema public
  grant select, insert, update, delete on tables to authenticated;

commit;
