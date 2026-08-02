-- ============================================
-- WIDEN contact COLUMN ON PROJECT TABLES
-- ============================================
-- contact was created as VARCHAR(20) (SUPABASE_SETUP.sql), but the
-- New Project form accepts "Email/Phone" combined values (e.g.
-- "john@company.com / +1-234-567"), which routinely exceed 20
-- characters and fail with:
-- "Database Error: value too long for type character varying(20)"

ALTER TABLE public.gsk_projects
ALTER COLUMN contact TYPE VARCHAR(255);

ALTER TABLE public.digitrix_projects
ALTER COLUMN contact TYPE VARCHAR(255);
