-- ============================================
-- CREATE PROJECT EXPENSES TABLES
-- ============================================
-- One running record per project: whether payment has
-- been received into the account, how much, and how much
-- was spent on that project. Used by the new "Expenses" page.

CREATE TABLE IF NOT EXISTS public.gsk_project_expenses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id BIGINT NOT NULL REFERENCES public.gsk_projects(id) ON DELETE CASCADE,
  project_name VARCHAR(255),
  payment_received BOOLEAN DEFAULT false,
  amount_received DECIMAL(15, 2) DEFAULT 0,
  expense_amount DECIMAL(15, 2) DEFAULT 0,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (project_id)
);

CREATE TABLE IF NOT EXISTS public.digitrix_project_expenses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id BIGINT NOT NULL REFERENCES public.digitrix_projects(id) ON DELETE CASCADE,
  project_name VARCHAR(255),
  payment_received BOOLEAN DEFAULT false,
  amount_received DECIMAL(15, 2) DEFAULT 0,
  expense_amount DECIMAL(15, 2) DEFAULT 0,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (project_id)
);

-- ============================================
-- INDEXES
-- ============================================

CREATE INDEX idx_gsk_project_expenses_project ON public.gsk_project_expenses(project_id);
CREATE INDEX idx_digitrix_project_expenses_project ON public.digitrix_project_expenses(project_id);

-- ============================================
-- ENABLE ROW LEVEL SECURITY
-- ============================================

ALTER TABLE public.gsk_project_expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.digitrix_project_expenses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view gsk project expenses" ON public.gsk_project_expenses
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "Users can insert gsk project expenses" ON public.gsk_project_expenses
  FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Users can update gsk project expenses" ON public.gsk_project_expenses
  FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "Users can view digitrix project expenses" ON public.digitrix_project_expenses
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "Users can insert digitrix project expenses" ON public.digitrix_project_expenses
  FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Users can update digitrix project expenses" ON public.digitrix_project_expenses
  FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

-- ============================================
-- GRANT PERMISSIONS
-- ============================================

GRANT SELECT, INSERT, UPDATE ON public.gsk_project_expenses TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.digitrix_project_expenses TO authenticated;

-- ============================================
-- NOTES
-- ============================================
-- 1. One row per project (UNIQUE project_id) - the "Add" button
--    on the Expenses page upserts this row instead of creating duplicates.
-- 2. payment_received / amount_received: whether & how much money for
--    that project has actually landed in the account (separate from the
--    quoted/invoiced amount).
-- 3. expense_amount: how much was spent on that project.
-- 4. The Company Revenue page sums expense_amount across all of a
--    company's projects to power the "Expenses", "Monthly Revenue after
--    Expenses" and "Yearly Revenue after Expenses" stat cards.
