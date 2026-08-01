import { useState } from 'react'
import { motion } from 'framer-motion'
import './NewProjectPage.css'

function NewProjectPage({ onSubmit, onBack }) {
  const [formData, setFormData] = useState({
    projectName: '',
    clientName: '',
    companyName: '',
    contact: '',
    types: [],
    quotation: '',
    description: '',
    deadline: '',
    status: [],
  })

  const projectTypeOptions = [
    'Website',
    'Mobile App',
    'Web Application',
    'Desktop Software',
    'E-commerce',
    'SaaS Platform',
    'API/Backend',
    'CMS',
    'Other'
  ]

  const statusOptions = [
    { value: 'active', label: '🟢 ACTIVE', color: '#00FF88' },
    { value: 'done', label: '✅ DONE', color: '#00D4FF' },
    { value: 'to_be_done', label: '⏳ TO BE DONE', color: '#FFA500' }
  ]

  const [errors, setErrors] = useState({})
  const [submitted, setSubmitted] = useState(false)

  const handleStatusChange = (statusValue) => {
    setFormData(prev => {
      const newStatus = prev.status.includes(statusValue)
        ? prev.status.filter(s => s !== statusValue)
        : [...prev.status, statusValue]
      return {
        ...prev,
        status: newStatus
      }
    })
    if (errors.status) {
      setErrors(prev => ({
        ...prev,
        status: ''
      }))
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }))
    }
  }

  const handleTypeChange = (e) => {
    const selectedOptions = Array.from(e.target.selectedOptions, option => option.value)
    setFormData(prev => ({
      ...prev,
      types: selectedOptions
    }))
    if (errors.types) {
      setErrors(prev => ({
        ...prev,
        types: ''
      }))
    }
  }

  const validateForm = () => {
    const newErrors = {}
    if (!formData.projectName.trim()) newErrors.projectName = 'Project name is required'
    if (!formData.clientName.trim()) newErrors.clientName = 'Client name is required'
    if (!formData.companyName.trim()) newErrors.companyName = 'Company name is required'
    if (!formData.contact.trim()) newErrors.contact = 'Contact is required'
    if (!formData.quotation.trim()) newErrors.quotation = 'Quotation is required'
    if (formData.types.length === 0) newErrors.types = 'Select at least one project type'
    if (formData.status.length === 0) newErrors.status = 'Select at least one status'
    return newErrors
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const newErrors = validateForm()

    if (Object.keys(newErrors).length === 0) {
      const dataToSubmit = {
        ...formData,
        type: formData.types.join(', '),
        status: formData.status.join(', ')
      }
      onSubmit(dataToSubmit)
      setSubmitted(true)
      setTimeout(() => {
        onBack()
      }, 1500)
    } else {
      setErrors(newErrors)
    }
  }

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
      className="new-project-page"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Background Animation */}
      <div className="page-bg">
        <motion.div className="bg-blob blob-1" animate={{ y: [0, 40, 0], x: [0, 30, 0] }} transition={{ duration: 25, repeat: Infinity }} />
        <motion.div className="bg-blob blob-2" animate={{ y: [0, -40, 0], x: [0, -30, 0] }} transition={{ duration: 30, repeat: Infinity }} />
      </div>

      {/* Header */}
      <motion.header className="project-header" variants={itemVariants}>
        <div className="header-content">
          <motion.button className="back-button" onClick={onBack} whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.95 }}>
            ← Back
          </motion.button>
          <h1>Create New Project</h1>
          <p>Fill in the details below to create a new project</p>
        </div>
      </motion.header>

      {/* Main Content */}
      <motion.main className="project-content" variants={itemVariants}>
        <motion.div className="form-container" variants={itemVariants}>
          {!submitted ? (
            <form onSubmit={handleSubmit} className="large-form">
              {/* Row 1: Project Name & Type */}
              <motion.div className="form-row" variants={itemVariants}>
                <div className="form-group full">
                  <label htmlFor="projectName">Project Name *</label>
                  <input
                    type="text"
                    id="projectName"
                    name="projectName"
                    value={formData.projectName}
                    onChange={handleChange}
                    placeholder="e.g., E-commerce Platform"
                    className={errors.projectName ? 'input-error' : ''}
                  />
                  {errors.projectName && <span className="error-text">{errors.projectName}</span>}
                </div>
              </motion.div>

              {/* Row 2: Client Name */}
              <motion.div className="form-row" variants={itemVariants}>
                <div className="form-group full">
                  <label htmlFor="clientName">Client Name *</label>
                  <input
                    type="text"
                    id="clientName"
                    name="clientName"
                    value={formData.clientName}
                    onChange={handleChange}
                    placeholder="e.g., John Doe"
                    className={errors.clientName ? 'input-error' : ''}
                  />
                  {errors.clientName && <span className="error-text">{errors.clientName}</span>}
                </div>
              </motion.div>

              {/* Row 2.5: Project Types Multi-Select */}
              <motion.div className="form-row" variants={itemVariants}>
                <div className="form-group full">
                  <label htmlFor="types">Project Types (Select One or More) *</label>
                  <select
                    id="types"
                    name="types"
                    multiple
                    value={formData.types}
                    onChange={handleTypeChange}
                    className={errors.types ? 'input-error' : ''}
                  >
                    {projectTypeOptions.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                  <p className="select-hint">💡 Hold Ctrl (Cmd on Mac) to select multiple types</p>
                  {errors.types && <span className="error-text">{errors.types}</span>}
                </div>
              </motion.div>

              {/* Row 2.7: Project Status Multi-Checkbox */}
              <motion.div className="form-row" variants={itemVariants}>
                <div className="form-group full">
                  <label>Project Status (Select One or More) *</label>
                  <div className="status-checkboxes">
                    {statusOptions.map((option) => (
                      <motion.label
                        key={option.value}
                        className={`status-checkbox ${formData.status.includes(option.value) ? 'checked' : ''}`}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        <input
                          type="checkbox"
                          name="status"
                          value={option.value}
                          checked={formData.status.includes(option.value)}
                          onChange={() => handleStatusChange(option.value)}
                        />
                        <span className="checkbox-label">{option.label}</span>
                      </motion.label>
                    ))}
                  </div>
                  {errors.status && <span className="error-text">{errors.status}</span>}
                </div>
              </motion.div>

              {/* Row 3: Company & Contact */}
              <motion.div className="form-row" variants={itemVariants}>
                <div className="form-group half">
                  <label htmlFor="companyName">Company Name *</label>
                  <input
                    type="text"
                    id="companyName"
                    name="companyName"
                    value={formData.companyName}
                    onChange={handleChange}
                    placeholder="e.g., Tech Solutions Inc"
                    className={errors.companyName ? 'input-error' : ''}
                  />
                  {errors.companyName && <span className="error-text">{errors.companyName}</span>}
                </div>
                <div className="form-group half">
                  <label htmlFor="contact">Contact (Email/Phone) *</label>
                  <input
                    type="text"
                    id="contact"
                    name="contact"
                    value={formData.contact}
                    onChange={handleChange}
                    placeholder="john@company.com / +1-234-567"
                    className={errors.contact ? 'input-error' : ''}
                  />
                  {errors.contact && <span className="error-text">{errors.contact}</span>}
                </div>
              </motion.div>

              {/* Row 4: Quotation & Deadline */}
              <motion.div className="form-row" variants={itemVariants}>
                <div className="form-group half">
                  <label htmlFor="quotation">Quotation/Budget *</label>
                  <input
                    type="text"
                    id="quotation"
                    name="quotation"
                    value={formData.quotation}
                    onChange={handleChange}
                    placeholder="e.g., $5,000 - $10,000"
                    className={errors.quotation ? 'input-error' : ''}
                  />
                  {errors.quotation && <span className="error-text">{errors.quotation}</span>}
                </div>
                <div className="form-group half">
                  <label htmlFor="deadline">Project Deadline</label>
                  <input
                    type="date"
                    id="deadline"
                    name="deadline"
                    value={formData.deadline}
                    onChange={handleChange}
                  />
                </div>
              </motion.div>

              {/* Row 5: Description */}
              <motion.div className="form-row" variants={itemVariants}>
                <div className="form-group full">
                  <label htmlFor="description">Project Description</label>
                  <textarea
                    id="description"
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    placeholder="Add any additional details about the project..."
                    rows="5"
                  />
                </div>
              </motion.div>

              {/* Buttons */}
              <motion.div className="form-buttons" variants={itemVariants}>
                <motion.button
                  type="button"
                  className="btn-cancel"
                  onClick={onBack}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  Cancel
                </motion.button>
                <motion.button
                  type="submit"
                  className="btn-submit"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  Create Project
                </motion.button>
              </motion.div>
            </form>
          ) : (
            <motion.div
              className="success-message"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
            >
              <div className="success-icon">✓</div>
              <h2>Project Created Successfully!</h2>
              <p>Redirecting to dashboard...</p>
            </motion.div>
          )}
        </motion.div>
      </motion.main>
    </motion.div>
  )
}

export default NewProjectPage
