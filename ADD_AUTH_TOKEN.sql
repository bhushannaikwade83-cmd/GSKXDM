-- ============================================
-- ADD AUTH_TOKEN COLUMN TO USERS TABLE
-- ============================================

-- Add auth_token column to users table
ALTER TABLE public.users
ADD COLUMN IF NOT EXISTS auth_token UUID UNIQUE;

-- Create index for faster auth_token lookups
CREATE INDEX IF NOT EXISTS idx_users_auth_token ON public.users(auth_token);

-- ============================================
-- UPDATE DIGITRIX USER WITH AUTH TOKEN
-- ============================================

-- Update the Digitrix user (DIGITRIXMEDIA05@GMAIL.COM) with the authentication token
UPDATE public.users
SET auth_token = '8dd8c5bc-fa22-4d4a-8ab8-bbd97205c7a7'
WHERE email = 'DIGITRIXMEDIA05@GMAIL.COM'
  AND company = 'digitrix_media';

-- ============================================
-- NOTES
-- ============================================
-- 1. auth_token is a unique UUID for each user's authentication
-- 2. This token must be matched during login for verification
-- 3. Only users with a valid auth_token can log in
-- 4. Index improves query performance for auth_token lookups
