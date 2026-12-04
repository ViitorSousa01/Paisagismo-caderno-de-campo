-- VerdeOS foundation: multi-tenant workspaces and field operations.
-- Apply in a Supabase project after enabling the auth schema.
create extension if not exists pgcrypto;

create type public.workspace_role as enum ('owner','admin','supervisor','worker','viewer');
create type public.work_order_status as enum ('draft','planned','in_progress','blocked','completed','cancelled');
create type public.work_order_priority as enum ('low','normal','high','urgent');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  phone text,
  avatar_path text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.workspaces (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique,
  workspace_type text not null default 'individual' check (workspace_type in ('individual','company','condominium','club')),
  owner_id uuid not null references auth.users(id),
  created_at timestamptz not null default now()
);

create table public.workspace_members (
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.workspace_role not null default 'worker',
  invited_by uuid references auth.users(id),
  joined_at timestamptz not null default now(),
  primary key (workspace_id,user_id)
);

create table public.clients (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  name text not null,
  client_type text not null default 'person' check (client_type in ('person','company','condominium','club')),
  phone text,
  email text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.sites (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  client_id uuid references public.clients(id) on delete set null,
  name text not null,
  address text,
  latitude double precision check (latitude between -90 and 90),
  longitude double precision check (longitude between -180 and 180),
  notes text,
  created_at timestamptz not null default now()
);

create table public.green_areas (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  site_id uuid not null references public.sites(id) on delete cascade,
  name text not null,
  area_type text not null default 'garden',
  area_m2 numeric(12,2) check (area_m2 is null or area_m2 >= 0),
  sunlight text,
  irrigation text,
  latitude double precision check (latitude between -90 and 90),
  longitude double precision check (longitude between -180 and 180),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.work_orders (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  site_id uuid references public.sites(id) on delete set null,
  green_area_id uuid references public.green_areas(id) on delete set null,
  title text not null,
  description text,
  status public.work_order_status not null default 'planned',
  priority public.work_order_priority not null default 'normal',
  assigned_to uuid references auth.users(id) on delete set null,
  scheduled_for timestamptz,
  started_at timestamptz,
  completed_at timestamptz,
  estimated_minutes integer check (estimated_minutes is null or estimated_minutes >= 0),
  actual_minutes integer check (actual_minutes is null or actual_minutes >= 0),
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.field_entries (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  work_order_id uuid references public.work_orders(id) on delete set null,
  green_area_id uuid references public.green_areas(id) on delete set null,
  author_id uuid not null references auth.users(id),
  entry_type text not null default 'observation',
  notes text not null,
  latitude double precision check (latitude between -90 and 90),
  longitude double precision check (longitude between -180 and 180),
  observed_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create table public.materials (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  name text not null,
  unit text not null default 'un',
  quantity numeric(12,3) not null default 0 check (quantity >= 0),
  minimum_quantity numeric(12,3) not null default 0 check (minimum_quantity >= 0),
  updated_at timestamptz not null default now()
);

create table public.material_movements (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  material_id uuid not null references public.materials(id) on delete cascade,
  work_order_id uuid references public.work_orders(id) on delete set null,
  quantity_delta numeric(12,3) not null check (quantity_delta <> 0),
  note text,
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now()
);

create table public.attachments (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  work_order_id uuid references public.work_orders(id) on delete cascade,
  green_area_id uuid references public.green_areas(id) on delete cascade,
  storage_path text not null,
  caption text,
  captured_at timestamptz,
  latitude double precision,
  longitude double precision,
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now()
);

create table public.subscriptions (
  workspace_id uuid primary key references public.workspaces(id) on delete cascade,
  plan text not null default 'free' check (plan in ('free','professional','teams','business')),
  status text not null default 'trial' check (status in ('trial','active','past_due','cancelled','incomplete')),
  provider text,
  provider_customer_id text,
  provider_subscription_id text,
  current_period_end timestamptz,
  updated_at timestamptz not null default now()
);

create index work_orders_workspace_schedule_idx on public.work_orders(workspace_id,scheduled_for);
create index work_orders_assignee_idx on public.work_orders(assigned_to,status);
create index green_areas_site_idx on public.green_areas(site_id);
create index field_entries_area_date_idx on public.field_entries(green_area_id,observed_at desc);
create index material_movements_material_date_idx on public.material_movements(material_id,created_at desc);

create or replace function public.is_workspace_member(target_workspace uuid)
returns boolean language sql stable security definer set search_path = public
as $$ select exists (
  select 1 from public.workspace_members m
  where m.workspace_id = target_workspace and m.user_id = auth.uid()
); $$;

create or replace function public.has_workspace_role(target_workspace uuid, allowed_roles public.workspace_role[])
returns boolean language sql stable security definer set search_path = public
as $$ select exists (
  select 1 from public.workspace_members m
  where m.workspace_id = target_workspace and m.user_id = auth.uid() and m.role = any(allowed_roles)
); $$;

alter table public.profiles enable row level security;
alter table public.workspaces enable row level security;
alter table public.workspace_members enable row level security;
alter table public.clients enable row level security;
alter table public.sites enable row level security;
alter table public.green_areas enable row level security;
alter table public.work_orders enable row level security;
alter table public.field_entries enable row level security;
alter table public.materials enable row level security;
alter table public.material_movements enable row level security;
alter table public.attachments enable row level security;
alter table public.subscriptions enable row level security;

create policy "profiles read self" on public.profiles for select to authenticated using (id = auth.uid());
create policy "profiles insert self" on public.profiles for insert to authenticated with check (id = auth.uid());
create policy "profiles update self" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

create policy "workspace members read" on public.workspaces for select to authenticated using (public.is_workspace_member(id));
create policy "workspace owners create" on public.workspaces for insert to authenticated with check (owner_id = auth.uid());
create policy "workspace admins update" on public.workspaces for update to authenticated using (public.has_workspace_role(id, array['owner','admin']::public.workspace_role[])) with check (public.has_workspace_role(id, array['owner','admin']::public.workspace_role[]));
create policy "workspace owners delete" on public.workspaces for delete to authenticated using (public.has_workspace_role(id, array['owner']::public.workspace_role[]));

create policy "members visible to workspace" on public.workspace_members for select to authenticated using (public.is_workspace_member(workspace_id));
create policy "admins manage members" on public.workspace_members for all to authenticated using (public.has_workspace_role(workspace_id, array['owner','admin']::public.workspace_role[])) with check (public.has_workspace_role(workspace_id, array['owner','admin']::public.workspace_role[]));

create policy "clients workspace access" on public.clients for all to authenticated using (public.is_workspace_member(workspace_id)) with check (public.has_workspace_role(workspace_id, array['owner','admin','supervisor','worker']::public.workspace_role[]));
create policy "sites workspace access" on public.sites for all to authenticated using (public.is_workspace_member(workspace_id)) with check (public.has_workspace_role(workspace_id, array['owner','admin','supervisor','worker']::public.workspace_role[]));
create policy "areas workspace access" on public.green_areas for all to authenticated using (public.is_workspace_member(workspace_id)) with check (public.has_workspace_role(workspace_id, array['owner','admin','supervisor','worker']::public.workspace_role[]));
create policy "orders workspace access" on public.work_orders for all to authenticated using (public.is_workspace_member(workspace_id)) with check (public.has_workspace_role(workspace_id, array['owner','admin','supervisor','worker']::public.workspace_role[]));
create policy "field entries workspace access" on public.field_entries for all to authenticated using (public.is_workspace_member(workspace_id)) with check (public.is_workspace_member(workspace_id) and author_id = auth.uid());
create policy "materials workspace access" on public.materials for all to authenticated using (public.is_workspace_member(workspace_id)) with check (public.has_workspace_role(workspace_id, array['owner','admin','supervisor','worker']::public.workspace_role[]));
create policy "material movements workspace access" on public.material_movements for all to authenticated using (public.is_workspace_member(workspace_id)) with check (public.is_workspace_member(workspace_id) and created_by = auth.uid());
create policy "attachments workspace access" on public.attachments for all to authenticated using (public.is_workspace_member(workspace_id)) with check (public.is_workspace_member(workspace_id) and created_by = auth.uid());
create policy "subscriptions visible to admins" on public.subscriptions for select to authenticated using (public.has_workspace_role(workspace_id, array['owner','admin']::public.workspace_role[]));

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public
as $$
declare new_workspace uuid;
begin
  insert into public.profiles(id,full_name) values (new.id, coalesce(new.raw_user_meta_data->>'full_name',''));
  insert into public.workspaces(name,workspace_type,owner_id)
  values (
    coalesce(nullif(new.raw_user_meta_data->>'workspace_name',''), nullif(new.raw_user_meta_data->>'full_name','') || ' — Meu espaço', 'Meu espaço'),
    'individual', new.id
  ) returning id into new_workspace;
  insert into public.workspace_members(workspace_id,user_id,role) values (new_workspace,new.id,'owner');
  insert into public.subscriptions(workspace_id,plan,status) values (new_workspace,'free','active');
  return new;
end; $$;

create trigger on_auth_user_created after insert on auth.users
for each row execute procedure public.handle_new_user();

-- Storage bucket is private. Create it in Supabase Storage as "verdeos-files";
-- authorize reads/writes through workspace membership and object path prefix.
