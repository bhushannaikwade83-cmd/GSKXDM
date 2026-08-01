-- ============================================
-- ADD AUTH_TOKEN FOR GSK CORE TECH USER
-- ============================================
-- Mirrors ADD_AUTH_TOKEN.sql (used for Digitrix). The auth_token
-- column already exists on public.users from that migration --
-- this just assigns a token to the GSK account so signInGSK's
-- auth_token verification (supabaseAuth.js) will succeed for it.

UPDATE public.users
SET auth_token = '2b5e83d7-acae-4de5-be16-b560848482b3'
WHERE email = 'gskcoretech@gmail.com'
  AND company = 'gsk_core_tech';

-- ============================================
-- NOTES
-- ============================================
-- 1. If this UPDATE affects 0 rows, the user's row either doesn't
--    exist yet in public.users, or its `company` column isn't
--    exactly 'gsk_core_tech' -- check with:
--    SELECT id, email, company, auth_token FROM public.users WHERE email = 'gskcoretech@gmail.com';
-- 2. auth_token must be UNIQUE (per SUPABASE_USERS_TABLE.sql/ADD_AUTH_TOKEN.sql) --
--    if this token is already assigned to another user the UPDATE will fail.
-- 3. Without this, GSK sign-in will now reject the account with
--    "Authentication token is missing" (signInGSK in src/lib/supabaseAuth.js).
