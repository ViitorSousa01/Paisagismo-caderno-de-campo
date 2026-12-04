-- Enforce tenant consistency for every tenant-scoped foreign-key relationship.
-- The target project was inspected before applying this migration: all 14 public
-- tables were empty. Composite constraints prevent a row in one workspace from
-- referencing a client, site, area, order, or material owned by another workspace.

begin;

alter table public.clients
  add constraint clients_workspace_id_id_key unique (workspace_id, id);
alter table public.sites
  add constraint sites_workspace_id_id_key unique (workspace_id, id);
alter table public.green_areas
  add constraint green_areas_workspace_id_id_key unique (workspace_id, id);
alter table public.work_orders
  add constraint work_orders_workspace_id_id_key unique (workspace_id, id);
alter table public.materials
  add constraint materials_workspace_id_id_key unique (workspace_id, id);

alter table public.sites drop constraint sites_client_id_fkey;
alter table public.sites
  add constraint sites_workspace_client_fkey
  foreign key (workspace_id, client_id)
  references public.clients (workspace_id, id);

alter table public.green_areas drop constraint green_areas_site_id_fkey;
alter table public.green_areas
  add constraint green_areas_workspace_site_fkey
  foreign key (workspace_id, site_id)
  references public.sites (workspace_id, id);

alter table public.work_orders drop constraint work_orders_site_id_fkey;
alter table public.work_orders drop constraint work_orders_green_area_id_fkey;
alter table public.work_orders
  add constraint work_orders_workspace_site_fkey
  foreign key (workspace_id, site_id)
  references public.sites (workspace_id, id),
  add constraint work_orders_workspace_area_fkey
  foreign key (workspace_id, green_area_id)
  references public.green_areas (workspace_id, id);

alter table public.field_entries drop constraint field_entries_work_order_id_fkey;
alter table public.field_entries drop constraint field_entries_green_area_id_fkey;
alter table public.field_entries
  add constraint field_entries_workspace_order_fkey
  foreign key (workspace_id, work_order_id)
  references public.work_orders (workspace_id, id),
  add constraint field_entries_workspace_area_fkey
  foreign key (workspace_id, green_area_id)
  references public.green_areas (workspace_id, id);

alter table public.material_movements drop constraint material_movements_material_id_fkey;
alter table public.material_movements drop constraint material_movements_work_order_id_fkey;
alter table public.material_movements
  add constraint material_movements_workspace_material_fkey
  foreign key (workspace_id, material_id)
  references public.materials (workspace_id, id),
  add constraint material_movements_workspace_order_fkey
  foreign key (workspace_id, work_order_id)
  references public.work_orders (workspace_id, id);

alter table public.attachments drop constraint attachments_work_order_id_fkey;
alter table public.attachments drop constraint attachments_green_area_id_fkey;
alter table public.attachments
  add constraint attachments_workspace_order_fkey
  foreign key (workspace_id, work_order_id)
  references public.work_orders (workspace_id, id),
  add constraint attachments_workspace_area_fkey
  foreign key (workspace_id, green_area_id)
  references public.green_areas (workspace_id, id);

alter table public.maintenance_routines drop constraint maintenance_routines_green_area_id_fkey;
alter table public.maintenance_routines
  add constraint maintenance_routines_workspace_area_fkey
  foreign key (workspace_id, green_area_id)
  references public.green_areas (workspace_id, id);

commit;
