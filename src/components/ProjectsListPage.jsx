import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import './ProjectsListPage.css'

function ProjectsListPage({ projects = [], onBack, selectedCompany }) {
  const [filteredProjects, setFilteredProjects] = useState(projects)
  const [searchTerm, setSearchTerm] = useState('')
  const [sortBy, setSortBy] = useState('newest')

  useEffect(() => {
    let filtered = projects

    // Search filter
    if (searchTerm.trim()) {
      filtered = filtered.filter(p =>
        p.project_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.client_name?.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    // Sort
    if (sortBy === 'newest') {
      filtered = filtered.sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    } else if (sortBy === 'oldest') {
      filtered = filtered.sort((a, b) => new Date(a.created_at) - new Date(b.created_at))
    } else if (sortBy === 'name') {
      filtered = filtered.sort((a, b) => a.project_name.localeCompare(b.project_name))
    } else if (sortBy === 'quotation_high') {
      filtered = filtered.sort((a, b) => parseFloat(b.quotation) - parseFloat(a.quotation))
    } else if (sortBy === 'quotation_low') {
      filtered = filtered.sort((a, b) => parseFloat(a.quotation) - parseFloat(b.quotation))
    }

    setFilteredProjects(filtered)
  }, [projects, searchTerm, sortBy])

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 },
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
      className="projects-list-page"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Header */}
      <motion.header className="projects-header" variants={itemVariants}>
        <div className="header-top">
          <motion.button
            className="back-button"
            onClick={onBack}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            ← Back to Dashboard
          </motion.button>
          <motion.h1 className="projects-title" variants={itemVariants}>
            All Projects
          </motion.h1>
          <div className="project-count">
            <span className="count-badge">{filteredProjects.length}</span>
          </div>
        </div>

        {/* Filters */}
        <motion.div className="filters-section" variants={itemVariants}>
          <div className="search-box">
            <input
              type="text"
              placeholder="🔍 Search by project or client name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
          </div>

          <div className="sort-box">
            <label>Sort By:</label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="sort-select"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="name">Project Name (A-Z)</option>
              <option value="quotation_high">Quotation (High to Low)</option>
              <option value="quotation_low">Quotation (Low to High)</option>
            </select>
          </div>
        </motion.div>
      </motion.header>

      {/* Projects List */}
      <motion.main className="projects-main" variants={itemVariants}>
        {filteredProjects.length === 0 ? (
          <motion.div
            className="no-projects"
            variants={itemVariants}
          >
            <div className="empty-icon">📭</div>
            <h2>No Projects Found</h2>
            <p>
              {searchTerm
                ? 'No projects match your search. Try different keywords.'
                : 'No projects created yet. Create one to get started!'}
            </p>
          </motion.div>
        ) : (
          <motion.div className="projects-grid" variants={containerVariants}>
            {filteredProjects.map((project, index) => (
              <motion.div
                key={project.id || index}
                className="project-card"
                variants={itemVariants}
                whileHover={{ scale: 1.02, y: -5 }}
                transition={{ type: 'spring', stiffness: 300, damping: 20 }}
              >
                {/* Card Header */}
                <div className="card-header">
                  <div className="project-info">
                    <h3 className="project-name">{project.project_name}</h3>
                    <p className="client-name">👤 {project.client_name}</p>
                  </div>
                  <div className="card-date">
                    {new Date(project.created_at).toLocaleDateString()}
                  </div>
                </div>

                {/* Card Body */}
                <div className="card-body">
                  {/* Project Type */}
                  <div className="info-row">
                    <label>Project Type:</label>
                    <div className="type-badges">
                      {typeof project.type === 'string'
                        ? project.type.split(',').map((t, i) => (
                            <span key={i} className="type-badge">
                              {t.trim()}
                            </span>
                          ))
                        : Array.isArray(project.type)
                        ? project.type.map((t, i) => (
                            <span key={i} className="type-badge">
                              {t}
                            </span>
                          ))
                        : <span className="type-badge">{project.type}</span>}
                    </div>
                  </div>

                  {/* Quotation */}
                  <div className="info-row">
                    <label>Quotation:</label>
                    <span className="quotation">
                      ₹ {parseFloat(project.quotation).toLocaleString('en-IN', {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </span>
                  </div>

                  {/* Deadline */}
                  <div className="info-row">
                    <label>Deadline:</label>
                    <span className="deadline">{project.deadline}</span>
                  </div>

                  {/* Description */}
                  {project.description && (
                    <div className="info-row description">
                      <label>Description:</label>
                      <p>{project.description}</p>
                    </div>
                  )}

                  {/* Contact */}
                  <div className="info-row">
                    <label>Contact:</label>
                    <span className="contact">📞 {project.contact}</span>
                  </div>

                  {/* Company */}
                  <div className="info-row">
                    <label>Company:</label>
                    <span className="company">{project.company_name}</span>
                  </div>
                </div>

                {/* Card Footer */}
                <div className="card-footer">
                  <div className="status-badges-container">
                    {typeof project.status === 'string'
                      ? project.status.split(',').map((s, i) => (
                          <span key={i} className={`status-badge badge-${s.trim().toLowerCase().replace('_', '-')}`}>
                            {s.trim() === 'active' && '🟢 ACTIVE'}
                            {s.trim() === 'done' && '✅ DONE'}
                            {s.trim() === 'to_be_done' && '⏳ TO BE DONE'}
                          </span>
                        ))
                      : Array.isArray(project.status)
                      ? project.status.map((s, i) => (
                          <span key={i} className={`status-badge badge-${s.toLowerCase().replace('_', '-')}`}>
                            {s === 'active' && '🟢 ACTIVE'}
                            {s === 'done' && '✅ DONE'}
                            {s === 'to_be_done' && '⏳ TO BE DONE'}
                          </span>
                        ))
                      : <span className="status-badge badge-active">🟢 ACTIVE</span>}
                  </div>
                  <span className="more-button">View →</span>
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}
      </motion.main>

      {/* Summary */}
      {filteredProjects.length > 0 && (
        <motion.footer className="projects-footer" variants={itemVariants}>
          <div className="summary">
            <span>Total Projects: <strong>{filteredProjects.length}</strong></span>
            <span>Total Value: <strong>₹ {filteredProjects
              .reduce((sum, p) => sum + parseFloat(p.quotation || 0), 0)
              .toLocaleString('en-IN', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}</strong></span>
          </div>
        </motion.footer>
      )}
    </motion.div>
  )
}

export default ProjectsListPage
