import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import './NewProject.css'

function NewProject({ isOpen, onClose, onSubmit }) {
  const [formData, setFormData] = useState({
    projectName: '',
    clientName: '',
    companyName: '',
    contact: '',
    type: 'website',
    quotation: '',
  })

  const [errors, setErrors] = useState({})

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

  const validateForm = () => {
    const newErrors = {}
    if (!formData.projectName.trim()) newErrors.projectName = 'Project name is required'
    if (!formData.clientName.trim()) newErrors.clientName = 'Client name is required'
    if (!formData.companyName.trim()) newErrors.companyName = 'Company name is required'
    if (!formData.contact.trim()) newErrors.contact = 'Contact is required'
    if (!formData.quotation.trim()) newErrors.quotation = 'Quotation is required'
    return newErrors
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const newErrors = validateForm()

    if (Object.keys(newErrors).length === 0) {
      onSubmit(formData)
      setFormData({
        projectName: '',
        clientName: '',
        companyName: '',
        contact: '',
        type: 'website',
        quotation: '',
      })
    } else {
      setErrors(newErrors)
    }
  }

  const handleClose = () => {
    setFormData({
      projectName: '',
      clientName: '',
      companyName: '',
      contact: '',
      type: 'website',
      quotation: '',
    })
    setErrors({})
    onClose()
  }

  const backdropVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1 },
  }

  const modalVariants = {
    hidden: { scale: 0.8, opacity: 0, y: 50 },
    visible: {
      scale: 1,
      opacity: 1,
      y: 0,
      transition: { type: 'spring', damping: 25, stiffness: 300 }
    },
    exit: { scale: 0.8, opacity: 0, y: 50 },
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            className="modal-backdrop"
            variants={backdropVariants}
            initial="hidden"
            animate="visible"
            exit="hidden"
            onClick={handleClose}
          />

          {/* Modal */}
          <motion.div
            className="modal-container"
            variants={modalVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
          >
            <div className="modal-header">
              <h2>Create New Project</h2>
              <button className="close-button" onClick={handleClose}>
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="project-form">
              {/* Project Name */}
              <motion.div className="form-group" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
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
              </motion.div>

              {/* Client Name */}
              <motion.div className="form-group" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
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
              </motion.div>

              {/* Company Name */}
              <motion.div className="form-group" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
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
              </motion.div>

              {/* Contact */}
              <motion.div className="form-group" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
                <label htmlFor="contact">Contact (Email/Phone) *</label>
                <input
                  type="text"
                  id="contact"
                  name="contact"
                  value={formData.contact}
                  onChange={handleChange}
                  placeholder="e.g., john@company.com / +1-234-567-8900"
                  className={errors.contact ? 'input-error' : ''}
                />
                {errors.contact && <span className="error-text">{errors.contact}</span>}
              </motion.div>

              {/* Project Type */}
              <motion.div className="form-group" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
                <label htmlFor="type">Project Type *</label>
                <select
                  id="type"
                  name="type"
                  value={formData.type}
                  onChange={handleChange}
                >
                  <option value="website">Website</option>
                  <option value="app">Mobile App</option>
                  <option value="web-app">Web Application</option>
                  <option value="desktop">Desktop Software</option>
                  <option value="other">Other</option>
                </select>
              </motion.div>

              {/* Quotation */}
              <motion.div className="form-group" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}>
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
              </motion.div>

              {/* Form Buttons */}
              <motion.div
                className="form-buttons"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
              >
                <button
                  type="button"
                  className="cancel-button"
                  onClick={handleClose}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="submit-button"
                >
                  Create Project
                </button>
              </motion.div>
            </form>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

export default NewProject
