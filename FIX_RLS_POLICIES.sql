-- ============================================
-- FIX RLS POLICIES - ALLOW SIGN UP
-- ============================================
-- Run this if you get RLS policy error on sign up

-- Drop existing policies
DROP POLICY IF EXISTS "Users can view own profile" ON public.users;
DROP POLICY IF EXISTS "Users can insert own profile" ON public.users;
DROP POLICY IF EXISTS "Users can update own profile" ON public.users;
DROP POLICY IF EXISTS "Service role can insert" ON public.users;
DROP POLICY IF EXISTS "Service role can select all" ON public.users;
DROP POLICY IF EXISTS "Service role can update all" ON public.users;

-- Create new simpler policies

-- Allow authenticated users to insert their own record
CREATE POLICY "allow_authenticated_insert" ON public.users
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = id);

-- Allow authenticated users to select their own record
CREATE POLICY "allow_authenticated_select" ON public.users
  FOR SELECT TO authenticated
  USING (auth.uid() = id);

-- Allow authenticated users to update their own record
CREATE POLICY "allow_authenticated_update" ON public.users
  FOR UPDATE TO authenticated
  USING (auth.uid() = id);

-- Allow service role (backend) to do everything
CREATE POLICY "allow_service_role_all" ON public.users
  FOR ALL TO service_role
  USING (true)
  WITH CHECK (true);

-- ============================================
-- GRANT PERMISSIONS (if needed)
-- ============================================

GRANT SELECT, INSERT, UPDATE, DELETE ON public.users TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.users TO service_role;

-- ============================================
