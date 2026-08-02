-- ============================================
-- ADD ITEMIZED EXPENSE BREAKDOWN TO PROJECT EXPENSES
-- ============================================
-- Lets each expense have a reason/description instead of just one
-- lump amount. expense_amount stays as the computed total (sum of
-- all items) so existing queries (Company Revenue stats) keep working.

ALTER TABLE public.gsk_project_expenses
ADD COLUMN IF NOT EXISTS expense_items JSONB DEFAULT '[]'::jsonb;

ALTER TABLE public.digitrix_project_expenses
ADD COLUMN IF NOT EXISTS expense_items JSONB DEFAULT '[]'::jsonb;

-- ============================================
-- NOTES
-- ============================================
-- expense_items shape: [{ "reason": "Hosting", "amount": 1200 }, ...]
-- expense_amount = sum of expense_items[].amount, kept in sync by the app.
