create table public.maintenance_routines (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  green_area_id uuid references public.green_areas(id) on delete set null,
  title text not null,
  interval_days integer not null default 7 check (interval_days > 0),
  next_due date not null,
  is_active boolean not null default true,
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.quotes (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  title text not null,
  created_on date not null default current_date,
  area_m2 numeric(12,2) not null default 0 check (area_m2 >= 0),
  material_volume_m3 numeric(12,3) not null default 0 check (material_volume_m3 >= 0),
  total_amount numeric(14,2) not null default 0 check (total_amount >= 0),
  labor_hours numeric(10,2) not null default 0 check (labor_hours >= 0),
  hourly_cost numeric(12,2) not null default 0 check (hourly_cost >= 0),
  markup_percent numeric(8,2) not null default 0 check (markup_percent >= 0),
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index maintenance_routines_workspace_due_idx
  on public.maintenance_routines(workspace_id,next_due) where is_active;
create index quotes_workspace_created_idx
  on public.quotes(workspace_id,created_on desc);

alter table public.maintenance_routines enable row level security;
alter table public.quotes enable row level security;

create policy "routines read" on public.maintenance_routines for select to authenticated
using (public.is_workspace_member(workspace_id));
create policy "routines insert" on public.maintenance_routines for insert to authenticated
with check (
  public.has_workspace_role(workspace_id,array['owner','admin','supervisor','worker']::public.workspace_role[])
  and created_by = (select auth.uid())
);
create policy "routines update" on public.maintenance_routines for update to authenticated
using (public.has_workspace_role(workspace_id,array['owner','admin','supervisor','worker']::public.workspace_role[]))
with check (public.has_workspace_role(workspace_id,array['owner','admin','supervisor','worker']::public.workspace_role[]));
create policy "routines delete" on public.maintenance_routines for delete to authenticated
using (public.has_workspace_role(workspace_id,array['owner','admin','supervisor']::public.workspace_role[]));

create policy "quotes read" on public.quotes for select to authenticated
using (public.is_workspace_member(workspace_id));
create policy "quotes insert" on public.quotes for insert to authenticated
with check (
  public.has_workspace_role(workspace_id,array['owner','admin','supervisor']::public.workspace_role[])
  and created_by = (select auth.uid())
);
create policy "quotes update" on public.quotes for update to authenticated
using (public.has_workspace_role(workspace_id,array['owner','admin','supervisor']::public.workspace_role[]))
with check (public.has_workspace_role(workspace_id,array['owner','admin','supervisor']::public.workspace_role[]));
create policy "quotes delete" on public.quotes for delete to authenticated
using (public.has_workspace_role(workspace_id,array['owner','admin','supervisor']::public.workspace_role[]));
