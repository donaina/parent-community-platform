-- Named role for display
alter table profiles add column if not exists admin_role text default null;

-- Rejection reason on verification requests
alter table verification_requests add column if not exists rejection_reason text default null;
