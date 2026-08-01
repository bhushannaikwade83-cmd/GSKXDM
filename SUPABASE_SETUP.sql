-- ============================================
-- SUPABASE DATABASE SETUP FOR CRM
-- ============================================
-- This SQL script creates the necessary tables
-- for GSK Core Tech and Digitrix Media companies
-- ============================================

-- ============================================
-- CREATE GSK CORE TECH PROJECTS TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS public.gsk_projects (
  id BIGSERIAL PRIMARY KEY,
  project_name VARCHAR(255) NOT NULL,
  client_name VARCHAR(255) NOT NULL,
  company_name VARCHAR(255) NOT NULL,
  contact VARCHAR(20) NOT NULL,
  type TEXT[] NOT NULL,  -- Array to store multiple project types
  quotation DECIMAL(12, 2) NOT NULL,
  description TEXT,
  deadline DATE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- ============================================
-- CREATE DIGITRIX MEDIA PROJECTS TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS public.digitrix_projects (
  id BIGSERIAL PRIMARY KEY,
  project_name VARCHAR(255) NOT NULL,
  client_name VARCHAR(255) NOT NULL,
  company_name VARCHAR(255) NOT NULL,
  contact VARCHAR(20) NOT NULL,
  type TEXT[] NOT NULL,  -- Array to store multiple project types
  quotation DECIMAL(12, 2) NOT NULL,
  description TEXT,
  deadline DATE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- ============================================
-- CREATE INDEXES FOR PERFORMANCE
-- ============================================

CREATE INDEX idx_gsk_projects_created_at ON public.gsk_projects(created_at DESC);
CREATE INDEX idx_gsk_projects_client_name ON public.gsk_projects(client_name);
CREATE INDEX idx_gsk_projects_deadline ON public.gsk_projects(deadline);

CREATE INDEX idx_digitrix_projects_created_at ON public.digitrix_projects(created_at DESC);
CREATE INDEX idx_digitrix_projects_client_name ON public.digitrix_projects(client_name);
CREATE INDEX idx_digitrix_projects_deadline ON public.digitrix_projects(deadline);

-- ============================================
-- ENABLE ROW LEVEL SECURITY (RLS)
-- ============================================

ALTER TABLE public.gsk_projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.digitrix_projects ENABLE ROW LEVEL SECURITY;

-- ============================================
-- CREATE RLS POLICIES FOR GSK PROJECTS
-- ============================================

-- Allow all authenticated users to see GSK projects (adjust if needed)
CREATE POLICY "Enable read access for all GSK users" ON public.gsk_projects
  FOR SELECT USING (true);

-- Allow authenticated users to insert GSK projects
CREATE POLICY "Enable insert for GSK projects" ON public.gsk_projects
  FOR INSERT WITH CHECK (true);

-- Allow update of GSK projects
CREATE POLICY "Enable update for GSK projects" ON public.gsk_projects
  FOR UPDATE USING (true);

-- Allow delete of GSK projects
CREATE POLICY "Enable delete for GSK projects" ON public.gsk_projects
  FOR DELETE USING (true);

-- ============================================
-- CREATE RLS POLICIES FOR DIGITRIX PROJECTS
-- ============================================

-- Allow all authenticated users to see Digitrix projects (adjust if needed)
CREATE POLICY "Enable read access for all Digitrix users" ON public.digitrix_projects
  FOR SELECT USING (true);

-- Allow authenticated users to insert Digitrix projects
CREATE POLICY "Enable insert for Digitrix projects" ON public.digitrix_projects
  FOR INSERT WITH CHECK (true);

-- Allow update of Digitrix projects
CREATE POLICY "Enable update for Digitrix projects" ON public.digitrix_projects
  FOR UPDATE USING (true);

-- Allow delete of Digitrix projects
CREATE POLICY "Enable delete for Digitrix projects" ON public.digitrix_projects
  FOR DELETE USING (true);

-- ============================================
-- GRANT PERMISSIONS TO ANON USER
-- ============================================

GRANT SELECT, INSERT, UPDATE, DELETE ON public.gsk_projects TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.digitrix_projects TO anon;

-- ============================================
-- NOTES
-- ============================================
-- 1. Both tables have identical schemas for consistency
-- 2. The "type" column stores multiple project types as a TEXT array
--    Example: {"Website", "Mobile App", "E-commerce"}
-- 3. Replace "true" in RLS policies with more restrictive conditions if needed
-- 4. Current RLS setup allows all authenticated users to access all projects
-- 5. For enhanced security, consider filtering by user email or company metadata
-- 6. Indexes improve query performance for common searches
-- 7. Timestamps use UTC timezone for consistency
