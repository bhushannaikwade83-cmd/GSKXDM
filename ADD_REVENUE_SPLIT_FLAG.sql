-- ============================================
-- ADD is_split FLAG TO REVENUE TABLES
-- ============================================
-- Lets each revenue entry choose whether it's shared 50-50
-- between GSK Core Tech and Digitrix Media, or belongs
-- entirely to the company that created it.
--
-- Existing rows default to TRUE (split) since their
-- digitrix_share/gsk_share were already stored as 50-50.

ALTER TABLE public.gsk_revenue
ADD COLUMN IF NOT EXISTS is_split BOOLEAN DEFAULT true;

ALTER TABLE public.digitrix_revenue
ADD COLUMN IF NOT EXISTS is_split BOOLEAN DEFAULT true;

-- ============================================
-- NOTES
-- ============================================
-- 1. is_split = true  -> digitrix_share and gsk_share are each 50% of calculated_total
-- 2. is_split = false -> the full calculated_total belongs to the company
--    that owns the table (gsk_share for gsk_revenue, digitrix_share for digitrix_revenue),
--    and the other company's share is 0
-- 3. The app's "Company Revenue" stat cards (Monthly/Yearly Revenue) now sum
--    each company's own share instead of the raw calculated_total.
