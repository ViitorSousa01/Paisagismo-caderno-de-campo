-- Trigger functions are invoked by PostgreSQL triggers, not by client RPC.
-- Remove default PUBLIC execution to reduce the callable surface of the exposed schema.
revoke all on function public.set_updated_at() from public, anon, authenticated;
