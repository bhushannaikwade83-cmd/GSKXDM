-- ============================================
-- CREATE USERS TABLE FOR STORING USER INFO
-- ============================================

CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email VARCHAR(255) NOT NULL UNIQUE,
  company VARCHAR(50) NOT NULL,
  company_name VARCHAR(255) NOT NULL,
  full_name VARCHAR(255),
  done BOOLEAN DEFAULT false,
  done_company VARCHAR(255),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- ENABLE ROW LEVEL SECURITY
-- ============================================

ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- ============================================
-- CREATE RLS POLICIES FOR USERS TABLE
-- ============================================

-- Allow users to see their own profile
CREATE POLICY "Users can view own profile" ON public.users
  FOR SELECT USING (auth.uid() = id);

-- Allow authenticated users to insert their own record (during sign up)
CREATE POLICY "Users can insert own profile" ON public.users
  FOR INSERT WITH CHECK (auth.uid() = id);

-- Allow users to update their own profile
CREATE POLICY "Users can update own profile" ON public.users
  FOR UPDATE USING (auth.uid() = id);

-- Allow service role to insert (for server-side operations)
CREATE POLICY "Service role can insert" ON public.users
  FOR INSERT TO service_role WITH CHECK (true);

-- Allow service role to select all
CREATE POLICY "Service role can select all" ON public.users
  FOR SELECT TO service_role USING (true);

-- Allow service role to update all
CREATE POLICY "Service role can update all" ON public.users
  FOR UPDATE TO service_role USING (true);

-- ============================================
-- GRANT PERMISSIONS
-- ============================================

GRANT SELECT, INSERT, UPDATE ON public.users TO authenticated;

-- ============================================
-- CREATE INDEX FOR FASTER QUERIES
-- ============================================

CREATE INDEX idx_users_email ON public.users(email);
CREATE INDEX idx_users_company ON public.users(company);

-- ============================================
-- NOTES
-- ============================================
-- 1. This table stores user profile information
-- 2. id references auth.users(id) - links to Supabase auth
-- 3. email stored for reference (also in auth.users)
-- 4. company and company_name stored for easy access
-- 5. RLS policies ensure users can only see/edit their own data
-- 6. Indexes improve query performance for email and company lookups
