-- Replace single admin_role with admin_roles array
alter table profiles add column if not exists admin_roles text[] default '{}';

-- Migrate existing single role into the array
update profiles set admin_roles = array[admin_role] where admin_role is not null;

-- Drop the old single-role column
alter table profiles drop column if exists admin_role;
