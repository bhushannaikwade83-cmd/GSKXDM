import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { getGSKSession, getDigitrixSession, getUserCompany, COMPANIES } from '../lib/supabaseAuth'
import { supabase } from '../lib/supabase'
import './Dashboard.css'

function Dashboard({ user, onLogout, onCreateProject, onViewProjects, onViewProfile, onViewRevenue, onViewDocuments, onViewExpenses, projects = [] }) {
  const [sessionUUID, setSessionUUID] = useState(null)
  const [companyName, setCompanyName] = useState('')
  const [stats, setStats] = useState({
    projectCount: 0,
    monthlyRevenue: 0,
    yearlyRevenue: 0,
    revenueCount: 0
  })

  useEffect(() => {
    // Get company-specific session UUID
    const company = getUserCompany(user)
    if (company === COMPANIES.GSK) {
      const gskSession = getGSKSession()
      if (gskSession?.sessionId) {
        setSessionUUID(gskSession.sessionId)
        setCompanyName('GSK Core Tech LLP')
      }
    } else if (company === COMPANIES.DIGITRIX) {
      const digitrixSession = getDigitrixSession()
      if (digitrixSession?.sessionId) {
        setSessionUUID(digitrixSession.sessionId)
        setCompanyName('Digitrix Media PVT LTD')
      }
    }
  }, [user])

  // Fetch dashboard stats
  useEffect(() => {
    const fetchStats = async () => {
      try {
        const company = getUserCompany(user)
        if (!company) return

        // Get project count
        const projectTableName = company === COMPANIES.DIGITRIX ? 'digitrix_projects' : 'gsk_projects'
        const { data: projectData, error: projectError } = await supabase
          .from(projectTableName)
          .select('id', { count: 'exact' })

        // Get revenue data
        const revenueTableName = company === COMPANIES.DIGITRIX ? 'digitrix_revenue' : 'gsk_revenue'
        const { data: revenueData, error: revenueError } = await supabase
          .from(revenueTableName)
          .select('*')

        if (!projectError && !revenueError) {
          const projectCount = projectData?.length || 0
          const revenueCount = revenueData?.length || 0
          // Use this company's own share of each entry (respects the split toggle)
          const yearlyRevenue = revenueData?.reduce((sum, rev) => {
            const share = company === COMPANIES.DIGITRIX ? rev.digitrix_share : rev.gsk_share
            return sum + (share ?? rev.calculated_total ?? 0)
          }, 0) || 0
          const monthlyRevenue = Math.round(yearlyRevenue / 12)

          setStats({
            projectCount,
            monthlyRevenue,
            yearlyRevenue,
            revenueCount
          })
        }
      } catch (error) {
        console.error('Error fetching stats:', error)
      }
    }

    fetchStats()
  }, [user])

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5 },
    },
  }

  return (
    <motion.div
      className="dashboard-container"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Header */}
      <motion.header className="dashboard-header" variants={itemVariants}>
        <div className="header-content">
          <div className="logo-section">
            <motion.div className="logo-display" whileHover={{ scale: 1.05 }}>
              <img src="/gsk-logo.jpeg" alt="GSK" className="header-logo" />
            </motion.div>
            <span className="logo-divider">×</span>
            <motion.div className="logo-display" whileHover={{ scale: 1.05 }}>
              <img src="/digitrix-logo.png" alt="Digitrix" className="header-logo" />
            </motion.div>
          </div>
          <div className="company-info">
            <h1>{companyName || 'Enterprise Dashboard'}</h1>
            <p>Session: {sessionUUID?.slice(0, 12)}...</p>
          </div>
          <div className="user-section">
            <span className="user-email">{user?.email}</span>
            {sessionUUID && (
              <span className="session-uuid" title={`Session UUID: ${sessionUUID}`}>
                🔐 {sessionUUID.slice(0, 8)}
              </span>
            )}
            <motion.button
              className="profile-button"
              onClick={onViewProfile}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              title="View your profile"
            >
              👤 Profile
            </motion.button>
            <motion.button
              className="logout-button"
              onClick={onLogout}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              Logout
            </motion.button>
          </div>
        </div>
      </motion.header>

      {/* Main Content */}
      <motion.main className="dashboard-main" variants={itemVariants}>
        <div className="dashboard-grid">
          {/* Stats Cards */}
          <motion.div className="card" variants={itemVariants}>
            <div className="card-icon">📁</div>
            <h3>Client Projects</h3>
            <p className="card-value">{stats.projectCount}</p>
            <p className="card-subtitle">{companyName}</p>
          </motion.div>

          <motion.div className="card" variants={itemVariants}>
            <div className="card-icon">📊</div>
            <h3>Monthly Revenue</h3>
            <p className="card-value">₹{stats.monthlyRevenue.toLocaleString('en-IN')}</p>
            <p className="card-subtitle">Average per month</p>
          </motion.div>

          <motion.div className="card" variants={itemVariants}>
            <div className="card-icon">💰</div>
            <h3>Yearly Revenue</h3>
            <p className="card-value">₹{stats.yearlyRevenue.toLocaleString('en-IN')}</p>
            <p className="card-subtitle">Annual total</p>
          </motion.div>

          <motion.div className="card" variants={itemVariants}>
            <div className="card-icon">✅</div>
            <h3>Revenue Entries</h3>
            <p className="card-value">{stats.revenueCount}</p>
            <p className="card-subtitle">Done</p>
          </motion.div>
        </div>

        {/* New Project Card */}
        <motion.div className="card new-project-card" variants={itemVariants} onClick={onCreateProject}>
          <div className="new-project-content">
            <div className="new-project-icon">+</div>
            <h3>Create New Project</h3>
            <p>Start a new project</p>
          </div>
        </motion.div>

        {/* Company Revenue Card */}
        <motion.div className="card revenue-card" variants={itemVariants} onClick={onViewRevenue}>
          <div className="revenue-content">
            <div className="revenue-icon">💰</div>
            <h3>Company Revenue</h3>
            <p>Manage revenue & expenses</p>
          </div>
        </motion.div>

        {/* Billing & Documents Card */}
        <motion.div className="card revenue-card" variants={itemVariants} onClick={onViewDocuments}>
          <div className="revenue-content">
            <div className="revenue-icon">🧾</div>
            <h3>Billing & Documents</h3>
            <p>Quotations, invoices & agreements</p>
          </div>
        </motion.div>

        {/* Project Expenses Card */}
        <motion.div className="card revenue-card" variants={itemVariants} onClick={onViewExpenses}>
          <div className="revenue-content">
            <div className="revenue-icon">📉</div>
            <h3>Project Expenses</h3>
            <p>Track payments received & spend per project</p>
          </div>
        </motion.div>

        {/* Welcome Section */}
        <motion.section className="welcome-section" variants={itemVariants}>
          <h2>Core Capabilities</h2>
          <div className="feature-list">
            <motion.div className="feature-item" variants={itemVariants}>
              <span className="feature-icon">✓</span>
              <div>
                <h4>Intelligent Contact Management</h4>
                <p>Centralized customer database with advanced segmentation, relationship mapping, and personalized interaction history</p>
              </div>
            </motion.div>
            <motion.div className="feature-item" variants={itemVariants}>
              <span className="feature-icon">✓</span>
              <div>
                <h4>Smart Pipeline Management</h4>
                <p>Real-time sales pipeline visibility, forecast accuracy, and deal progression tracking with automated workflows</p>
              </div>
            </motion.div>
            <motion.div className="feature-item" variants={itemVariants}>
              <span className="feature-icon">✓</span>
              <div>
                <h4>Advanced Business Intelligence</h4>
                <p>Comprehensive analytics, custom dashboards, predictive insights, and data-driven decision making tools</p>
              </div>
            </motion.div>
          </div>
        </motion.section>

        {/* Projects List */}
        {projects.length > 0 && (
          <motion.section className="projects-section" variants={itemVariants}>
            <div className="projects-header-row">
              <h2>Recent Projects</h2>
              <motion.button
                className="view-all-button"
                onClick={onViewProjects}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                View All Projects ({projects.length}) →
              </motion.button>
            </div>
            <div className="projects-list">
              {projects.slice(0, 5).map((project, index) => (
                <motion.div key={project.id || index} className="project-item" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: index * 0.1 }}>
                  <div className="project-header">
                    <h4>{project.project_name || project.projectName}</h4>
                    <span className="project-type">
                      {typeof project.type === 'string'
                        ? project.type.split(',')[0].trim()
                        : Array.isArray(project.type)
                        ? project.type[0]
                        : project.type}
                    </span>
                  </div>
                  <p className="project-client">{project.client_name || project.clientName} • {project.company_name || project.companyName}</p>
                  <p className="project-contact">📞 {project.contact}</p>
                  <p className="project-quotation">💰 ₹{parseFloat(project.quotation || 0).toLocaleString('en-IN')}</p>
                </motion.div>
              ))}
            </div>
          </motion.section>
        )}
      </motion.main>
    </motion.div>
  )
}

export default Dashboard
