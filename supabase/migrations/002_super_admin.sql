-- Super admin and role-based permissions
alter table profiles add column if not exists is_super_admin boolean default false;
alter table profiles add column if not exists admin_permissions text[] default '{}';

-- Set ayoolaina@gmail.com as the super admin
update profiles
set is_super_admin = true,
    is_admin = true,
    admin_permissions = array['verifications', 'playdates', 'users']
where email = 'ayoolaina@gmail.com';

-- Super admins can update is_admin / is_super_admin / admin_permissions on other profiles
-- (covered by the existing "Admins can update any profile" policy, or add explicitly:)
-- No additional policy needed as long as 001_admin_policies migration was run.
