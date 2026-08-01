-- ============================================
-- CREATE COMPANY REVENUE TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS public.company_revenue (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company VARCHAR(50) NOT NULL,
  company_name VARCHAR(255) NOT NULL,
  amount DECIMAL(15, 2) NOT NULL,
  revenue_type VARCHAR(20) NOT NULL CHECK (revenue_type IN ('monthly', 'yearly')),
  project_id UUID REFERENCES public.projects(id) ON DELETE CASCADE,
  project_name VARCHAR(255),
  total_expenses DECIMAL(15, 2) DEFAULT 0,
  calculated_total DECIMAL(15, 2) NOT NULL,
  digitrix_share DECIMAL(15, 2) DEFAULT 0,
  gsk_share DECIMAL(15, 2) DEFAULT 0,
  status VARCHAR(50) DEFAULT 'active',
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- CREATE REVENUE EXPENSES TABLE (Dynamic Fields)
-- ============================================

CREATE TABLE IF NOT EXISTS public.revenue_expenses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  revenue_id UUID NOT NULL REFERENCES public.company_revenue(id) ON DELETE CASCADE,
  expense_name VARCHAR(255) NOT NULL,
  expense_amount DECIMAL(15, 2) NOT NULL,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- CREATE REVENUE SPLITS TABLE (Track 50-50 Split)
-- ============================================

CREATE TABLE IF NOT EXISTS public.revenue_splits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  revenue_id UUID NOT NULL REFERENCES public.company_revenue(id) ON DELETE CASCADE,
  digitrix_amount DECIMAL(15, 2) NOT NULL,
  gsk_amount DECIMAL(15, 2) NOT NULL,
  split_percentage INT DEFAULT 50,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- CREATE INDEXES FOR FASTER QUERIES
-- ============================================

CREATE INDEX idx_revenue_company ON public.company_revenue(company);
CREATE INDEX idx_revenue_project ON public.company_revenue(project_id);
CREATE INDEX idx_revenue_created ON public.company_revenue(created_at);
CREATE INDEX idx_expenses_revenue ON public.revenue_expenses(revenue_id);
CREATE INDEX idx_splits_revenue ON public.revenue_splits(revenue_id);

-- ============================================
-- ENABLE ROW LEVEL SECURITY
-- ============================================

ALTER TABLE public.company_revenue ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.revenue_expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.revenue_splits ENABLE ROW LEVEL SECURITY;

-- ============================================
-- RLS POLICIES FOR COMPANY_REVENUE
-- ============================================

-- Allow service role full access
CREATE POLICY "Service role can manage revenue" ON public.company_revenue
  FOR ALL TO service_role USING (true) WITH CHECK (true);

-- Allow authenticated users to view revenue data
CREATE POLICY "Users can view company revenue" ON public.company_revenue
  FOR SELECT TO authenticated USING (true);

-- Allow insert for authenticated users
CREATE POLICY "Users can insert revenue" ON public.company_revenue
  FOR INSERT TO authenticated WITH CHECK (true);

-- Allow update for authenticated users
CREATE POLICY "Users can update revenue" ON public.company_revenue
  FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

-- ============================================
-- RLS POLICIES FOR REVENUE_EXPENSES
-- ============================================

CREATE POLICY "Service role can manage expenses" ON public.revenue_expenses
  FOR ALL TO service_role USING (true) WITH CHECK (true);

CREATE POLICY "Users can view expenses" ON public.revenue_expenses
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Users can insert expenses" ON public.revenue_expenses
  FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Users can update expenses" ON public.revenue_expenses
  FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

-- ============================================
-- RLS POLICIES FOR REVENUE_SPLITS
-- ============================================

CREATE POLICY "Service role can manage splits" ON public.revenue_splits
  FOR ALL TO service_role USING (true) WITH CHECK (true);

CREATE POLICY "Users can view splits" ON public.revenue_splits
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Users can insert splits" ON public.revenue_splits
  FOR INSERT TO authenticated WITH CHECK (true);

-- ============================================
-- GRANT PERMISSIONS
-- ============================================

GRANT SELECT, INSERT, UPDATE ON public.company_revenue TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.revenue_expenses TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.revenue_splits TO authenticated;

-- ============================================
-- TABLE STRUCTURE SUMMARY
-- ============================================
-- company_revenue:
--   - id: UUID
--   - company: digitrix_media or gsk_core_tech
--   - company_name: Full company name
--   - amount: Base revenue amount
--   - revenue_type: monthly or yearly
--   - project_id: Link to projects table
--   - project_name: Project name (cached)
--   - total_expenses: Sum of all expenses
--   - calculated_total: amount - total_expenses
--   - digitrix_share: 50% of calculated_total
--   - gsk_share: 50% of calculated_total
--   - status: active, completed, etc
--   - notes: Additional notes
--
-- revenue_expenses:
--   - id: UUID
--   - revenue_id: Foreign key to company_revenue
--   - expense_name: e.g., "Domain", "Hosting"
--   - expense_amount: Cost amount
--   - description: Details
--
-- revenue_splits:
--   - id: UUID
--   - revenue_id: Foreign key to company_revenue
--   - digitrix_amount: 50% share
--   - gsk_amount: 50% share
--   - split_percentage: 50 (can be customized)
