-- ============================================
-- FIX MISSING company METADATA FOR GSK USER
-- ============================================
-- signInGSK checks data.user.user_metadata.company === 'gsk_core_tech'.
-- This account's metadata only has {email_verified: true} -- it was
-- likely created outside the app's normal signUpGSK() flow, so the
-- company field was never set. This adds it directly to auth.users.

UPDATE auth.users
SET raw_user_meta_data = raw_user_meta_data
  || '{"company": "gsk_core_tech", "company_name": "GSK Core Tech LLP"}'::jsonb
WHERE email = 'gskcoretech@gmail.com';

-- ============================================
-- VERIFY
-- ============================================
-- SELECT id, email, raw_user_meta_data FROM auth.users WHERE email = 'gskcoretech@gmail.com';

-- ============================================
-- NOTES
-- ============================================
-- 1. Run this BEFORE testing login again -- without it, signInGSK
--    rejects the account at the company check before ever reaching
--    the auth_token check added in ADD_GSK_AUTH_TOKEN.sql.
-- 2. Run ADD_GSK_AUTH_TOKEN.sql too (order doesn't matter, both are
--    needed) -- that sets auth_token on the public.users row, this
--    sets company on the auth.users row. Two different tables.
-- 3. If public.users doesn't have a row for this email yet either,
--    check with:
--    SELECT * FROM public.users WHERE email = 'gskcoretech@gmail.com';
--    and insert one manually if missing (id must match auth.users.id):
--    INSERT INTO public.users (id, email, company, company_name, auth_token)
--    SELECT id, email, 'gsk_core_tech', 'GSK Core Tech LLP', '2b5e83d7-acae-4de5-be16-b560848482b3'
--    FROM auth.users WHERE email = 'gskcoretech@gmail.com'
--    ON CONFLICT (id) DO UPDATE SET auth_token = EXCLUDED.auth_token, company = EXCLUDED.company;
