-- Admin RLS policies
-- Admins need to update any profile (verify/unverify users)
create policy "Admins can update any profile" on profiles
  for update using (
    exists (select 1 from profiles where id = auth.uid() and is_admin = true)
  );

-- Admins can update any playdate (cancel/reopen)
create policy "Admins can update any playdate" on playdates
  for update using (
    exists (select 1 from profiles where id = auth.uid() and is_admin = true)
  );

-- Admins can view and update all verification requests
create policy "Admins can manage all verification requests" on verification_requests
  for all using (
    exists (select 1 from profiles where id = auth.uid() and is_admin = true)
  );

-- Credit transactions: allow authenticated users to insert their own
create policy "Users can insert own transactions" on credit_transactions
  for insert with check (auth.uid() = user_id);

-- Admins can insert transactions for any user (e.g. bonus credits on verification)
create policy "Admins can insert any transaction" on credit_transactions
  for insert with check (
    exists (select 1 from profiles where id = auth.uid() and is_admin = true)
  );

-- Grant yourself admin access (run this once, replace with your email):
-- update profiles set is_admin = true where email = 'your@email.com';
