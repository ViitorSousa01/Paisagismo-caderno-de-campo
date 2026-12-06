-- The Data API requires SQL privileges in addition to RLS policies.
-- Authenticated users receive table-level capabilities; row access remains
-- constrained by the per-table RLS policies. Anonymous users receive none.
grant usage on schema public to authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant usage on schema private to authenticated;
grant execute on function public.is_workspace_member(uuid) to authenticated;
grant execute on function public.has_workspace_role(uuid, public.workspace_role[]) to authenticated;
grant execute on function private.is_workspace_member(uuid) to authenticated;
grant execute on function private.has_workspace_role(uuid, public.workspace_role[]) to authenticated;

alter default privileges in schema public
  grant select, insert, update, delete on tables to authenticated;

alter default privileges in schema public
  grant usage, select on sequences to authenticated;

revoke all on all tables in schema public from anon;
revoke all on all sequences in schema public from anon;
