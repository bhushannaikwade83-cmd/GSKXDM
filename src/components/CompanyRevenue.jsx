import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { supabase } from '../lib/supabase'
import { getDigitrixSession, getGSKSession, getUserCompany, COMPANIES } from '../lib/supabaseAuth'
import './CompanyRevenue.css'

function CompanyRevenue({ user, onBack, selectedCompany }) {
  const [revenues, setRevenues] = useState([])
  const [projects, setProjects] = useState([])
  const [totalProjectExpenses, setTotalProjectExpenses] = useState(0)
  const [showForm, setShowForm] = useState(false)
  const [loading, setLoading] = useState(false)
  const [companyName, setCompanyName] = useState('')

  // Form state
  const [formData, setFormData] = useState({
    amount: '',
    revenue_type: 'monthly',
    project_id: '',
    notes: '',
    isSplit: true
  })
  const [expenses, setExpenses] = useState([])
  const [newExpense, setNewExpense] = useState({ name: '', amount: '' })
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [deleteProjectId, setDeleteProjectId] = useState('')
  const [editingRevenueId, setEditingRevenueId] = useState(null)

  // Get company info
  useEffect(() => {
    const company = getUserCompany(user)
    if (company === COMPANIES.GSK) {
      setCompanyName('GSK Core Tech LLP')
    } else if (company === COMPANIES.DIGITRIX) {
      setCompanyName('Digitrix Media PVT LTD')
    }
    fetchProjects()
    fetchRevenues()
    fetchProjectExpenses()
  }, [user])

  const fetchProjectExpenses = async () => {
    try {
      const company = getUserCompany(user)
      const tableName = company === COMPANIES.DIGITRIX ? 'digitrix_project_expenses' : 'gsk_project_expenses'

      const { data, error } = await supabase
        .from(tableName)
        .select('expense_amount')

      if (error) throw error
      const total = (data || []).reduce((sum, row) => sum + (parseFloat(row.expense_amount) || 0), 0)
      setTotalProjectExpenses(total)
    } catch (error) {
      console.error('Error fetching project expenses:', error)
    }
  }

  const fetchProjects = async () => {
    try {
      const company = getUserCompany(user)

      // Determine correct table based on company
      let tableName = company === COMPANIES.DIGITRIX ? 'digitrix_projects' : 'gsk_projects'

      const { data, error } = await supabase
        .from(tableName)
        .select('id, project_name')

      if (error) throw error
      setProjects(data || [])
      console.log(`✅ Loaded ${data?.length || 0} projects from ${tableName}`)
    } catch (error) {
      console.error('Error fetching projects:', error)
    }
  }

  const fetchRevenues = async () => {
    try {
      const company = getUserCompany(user)

      // Determine correct table based on company
      let tableName = company === COMPANIES.DIGITRIX ? 'digitrix_revenue' : 'gsk_revenue'

      const { data, error } = await supabase
        .from(tableName)
        .select('*')
        .order('created_at', { ascending: false })

      if (error) throw error
      setRevenues(data || [])
      console.log(`✅ Loaded ${data?.length || 0} revenues from ${tableName}`)
    } catch (error) {
      console.error('Error fetching revenues:', error)
    }
  }

  const handleEditRevenue = async (revenue) => {
    try {
      const company = getUserCompany(user)
      const expenseTable = company === COMPANIES.DIGITRIX ? 'digitrix_revenue_expenses' : 'gsk_revenue_expenses'

      const { data, error } = await supabase
        .from(expenseTable)
        .select('expense_name, expense_amount')
        .eq('revenue_id', revenue.id)

      if (error) throw error

      setExpenses(
        (data || []).map(exp => ({ name: exp.expense_name, amount: parseFloat(exp.expense_amount) || 0 }))
      )
      setFormData({
        amount: revenue.amount,
        revenue_type: revenue.revenue_type,
        project_id: String(revenue.project_id),
        notes: revenue.notes || '',
        isSplit: revenue.is_split !== false
      })
      setEditingRevenueId(revenue.id)
      setShowForm(true)
    } catch (error) {
      console.error('Error loading revenue for edit:', error)
      alert('❌ Error loading revenue: ' + error.message)
    }
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: name === 'amount' ? parseFloat(value) || '' : value
    }))
  }

  const handleAddExpense = () => {
    if (newExpense.name && newExpense.amount) {
      setExpenses(prev => [...prev, { name: newExpense.name, amount: parseFloat(newExpense.amount) }])
      setNewExpense({ name: '', amount: '' })
    }
  }

  const handleRemoveExpense = (index) => {
    setExpenses(prev => prev.filter((_, i) => i !== index))
  }

  const handleSplitToggle = () => {
    setFormData(prev => ({ ...prev, isSplit: !prev.isSplit }))
  }

  const calculateTotals = () => {
    const company = getUserCompany(user)
    const baseAmount = parseFloat(formData.amount) || 0
    const totalExpenses = expenses.reduce((sum, exp) => sum + exp.amount, 0)
    const calculated_total = baseAmount - totalExpenses

    // If yearly, don't multiply; if monthly, multiply by 12
    let yearly_amount, monthly_amount

    if (formData.revenue_type === 'monthly') {
      yearly_amount = calculated_total * 12
      monthly_amount = calculated_total
    } else {
      yearly_amount = calculated_total
      monthly_amount = calculated_total / 12
    }

    // If split is enabled, share 50-50. Otherwise the full amount belongs
    // only to the company that created this entry.
    const isSplit = formData.isSplit
    const digitrix_yearly = isSplit ? yearly_amount * 0.5 : (company === COMPANIES.DIGITRIX ? yearly_amount : 0)
    const gsk_yearly = isSplit ? yearly_amount * 0.5 : (company === COMPANIES.GSK ? yearly_amount : 0)
    const digitrix_monthly = isSplit ? monthly_amount * 0.5 : (company === COMPANIES.DIGITRIX ? monthly_amount : 0)
    const gsk_monthly = isSplit ? monthly_amount * 0.5 : (company === COMPANIES.GSK ? monthly_amount : 0)

    return {
      base: baseAmount,
      expenses: totalExpenses,
      calculated: calculated_total,
      yearly: yearly_amount,
      monthly: monthly_amount,
      digitrix_yearly,
      gsk_yearly,
      digitrix_monthly,
      gsk_monthly
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      // Validate project selection
      if (!formData.project_id) {
        alert('❌ Please select a project')
        setLoading(false)
        return
      }

      const company = getUserCompany(user)
      const totals = calculateTotals()

      // Get project name from selected project
      const selectedProject = projects.find(p => p.id === parseInt(formData.project_id))
      if (!selectedProject) {
        alert('❌ Invalid project selected')
        setLoading(false)
        return
      }

      const projectName = selectedProject.project_name

      // Determine correct tables based on company
      let revenueTable = company === COMPANIES.DIGITRIX ? 'digitrix_revenue' : 'gsk_revenue'
      let expenseTable = company === COMPANIES.DIGITRIX ? 'digitrix_revenue_expenses' : 'gsk_revenue_expenses'
      let splitTable = company === COMPANIES.DIGITRIX ? 'digitrix_revenue_splits' : 'gsk_revenue_splits'

      const revenuePayload = {
        company: company,
        company_name: companyName,
        amount: totals.base,
        revenue_type: formData.revenue_type,
        project_id: formData.project_id,
        project_name: projectName,
        total_expenses: totals.expenses,
        calculated_total: totals.yearly,
        digitrix_share: totals.digitrix_yearly,
        gsk_share: totals.gsk_yearly,
        is_split: formData.isSplit,
        notes: formData.notes
      }

      let revenueId = editingRevenueId

      if (editingRevenueId) {
        // Update existing revenue entry
        const { error: updateError } = await supabase
          .from(revenueTable)
          .update(revenuePayload)
          .eq('id', editingRevenueId)

        if (updateError) throw updateError
        console.log(`✅ Revenue updated in ${revenueTable}`)

        // Replace expenses with the current set
        const { error: deleteExpensesError } = await supabase
          .from(expenseTable)
          .delete()
          .eq('revenue_id', editingRevenueId)

        if (deleteExpensesError) throw deleteExpensesError
      } else {
        // Insert new revenue entry
        const { data: revenueData, error: revenueError } = await supabase
          .from(revenueTable)
          .insert([revenuePayload])
          .select()

        if (revenueError) throw revenueError
        revenueId = revenueData[0].id
        console.log(`✅ Revenue inserted into ${revenueTable}`)
      }

      // Insert expenses
      if (expenses.length > 0 && revenueId) {
        const expenseRows = expenses.map(exp => ({
          revenue_id: revenueId,
          expense_name: exp.name,
          expense_amount: exp.amount
        }))

        const { error: expenseError } = await supabase
          .from(expenseTable)
          .insert(expenseRows)

        if (expenseError) throw expenseError
        console.log(`✅ Expenses inserted into ${expenseTable}`)
      }

      // Insert/refresh splits
      if (revenueId) {
        if (editingRevenueId) {
          await supabase.from(splitTable).delete().eq('revenue_id', revenueId)
        }

        const { error: splitError } = await supabase
          .from(splitTable)
          .insert([{
            revenue_id: revenueId,
            digitrix_amount: totals.digitrix_yearly,
            gsk_amount: totals.gsk_yearly,
            split_percentage: 50
          }])

        if (splitError) throw splitError
        console.log(`✅ Splits saved in ${splitTable}`)
      }

      console.log('✅ All revenue data saved successfully')
      fetchRevenues()
      setShowForm(false)
      resetForm()
    } catch (error) {
      console.error('Error saving revenue:', error)
      alert('Error saving revenue: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  const resetForm = () => {
    setFormData({ amount: '', revenue_type: 'monthly', project_id: '', notes: '', isSplit: true })
    setExpenses([])
    setNewExpense({ name: '', amount: '' })
    setEditingRevenueId(null)
  }

  const handleDeleteRevenue = async (revenueId) => {
    // Confirm deletion
    const confirm = window.confirm('⚠️ Are you sure you want to delete this revenue entry?\n\nThis will delete:\n- Revenue entry\n- All associated expenses\n- Split records')

    if (!confirm) return

    setLoading(true)
    try {
      const company = getUserCompany(user)
      const tableName = company === COMPANIES.DIGITRIX ? 'digitrix_revenue' : 'gsk_revenue'

      // Delete the revenue entry (cascade will delete expenses and splits)
      const { error } = await supabase
        .from(tableName)
        .delete()
        .eq('id', revenueId)

      if (error) throw error

      console.log(`✅ Revenue entry deleted from ${tableName}`)
      fetchRevenues()
    } catch (error) {
      console.error('Error deleting revenue:', error)
      alert('❌ Error deleting revenue: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  const handleBulkDelete = async () => {
    if (!deleteProjectId) {
      alert('❌ Please select a project')
      return
    }

    const selectedProject = projects.find(p => p.id === parseInt(deleteProjectId))
    const confirm = window.confirm(`⚠️ Delete ALL revenues for "${selectedProject?.project_name}"?\n\nThis will delete:\n- All revenue entries\n- All expenses\n- All split records\n\nThis action CANNOT be undone!`)

    if (!confirm) return

    setLoading(true)
    try {
      const company = getUserCompany(user)
      const tableName = company === COMPANIES.DIGITRIX ? 'digitrix_revenue' : 'gsk_revenue'

      // Delete all revenues for this project
      const { error } = await supabase
        .from(tableName)
        .delete()
        .eq('project_id', deleteProjectId)

      if (error) throw error

      console.log(`✅ All revenues deleted for project ${deleteProjectId}`)
      alert(`✅ Deleted all revenues for ${selectedProject?.project_name}`)
      setShowDeleteModal(false)
      setDeleteProjectId('')
      fetchRevenues()
    } catch (error) {
      console.error('Error deleting revenues:', error)
      alert('❌ Error deleting revenues: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  const totals = calculateTotals()

  // The share of a revenue entry that actually belongs to this company
  // (accounts for the 50-50 split toggle set when the entry was added).
  const ownShareOf = (rev) => {
    const company = getUserCompany(user)
    const share = company === COMPANIES.DIGITRIX ? rev.digitrix_share : rev.gsk_share
    return share ?? rev.calculated_total ?? 0
  }

  // Calculate statistics
  const calculateStats = () => {
    // Filter out entries without proper project names
    const validRevenues = revenues.filter(rev => rev.project_name && rev.project_name !== 'N/A')

    const totalYearly = validRevenues.reduce((sum, rev) => sum + ownShareOf(rev), 0)
    const totalMonthly = Math.round(totalYearly / 12)
    const projectCount = projects.length
    const revenueCount = validRevenues.length

    // Group by project
    const projectStats = {}
    validRevenues.forEach(rev => {
      const projectName = rev.project_name || 'Unknown'
      if (!projectStats[projectName]) {
        projectStats[projectName] = { yearly: 0, count: 0 }
      }
      projectStats[projectName].yearly += ownShareOf(rev)
      projectStats[projectName].count += 1
    })

    const monthlyExpenses = Math.round(totalProjectExpenses / 12)
    const yearlyAfterExpenses = totalYearly - totalProjectExpenses
    const monthlyAfterExpenses = totalMonthly - monthlyExpenses

    return {
      projectCount,
      revenueCount,
      totalYearly,
      totalMonthly,
      projectStats,
      totalExpenses: totalProjectExpenses,
      yearlyAfterExpenses,
      monthlyAfterExpenses
    }
  }

  const stats = calculateStats()

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5 } }
  }

  return (
    <motion.div
      className="revenue-container"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Header */}
      <motion.div className="revenue-header" variants={itemVariants}>
        <button onClick={onBack} className="back-button">← Back</button>
        <h1>💰 Company Revenue Management</h1>
        <p className="company-label">{companyName}</p>
      </motion.div>

      {/* Main Content */}
      <motion.div className="revenue-main" variants={itemVariants}>
        {/* Statistics Cards */}
        <motion.div className="stats-grid" variants={itemVariants}>
          {/* Client Projects */}
          <motion.div className="stat-card projects-card" layoutId="stat-projects">
            <div className="stat-icon">📊</div>
            <div className="stat-content">
              <p className="stat-label">Client Projects</p>
              <p className="stat-value">{stats.projectCount}</p>
              <p className="stat-subtitle">{companyName}</p>
            </div>
          </motion.div>

          {/* Monthly Revenue */}
          <motion.div className="stat-card monthly-card" layoutId="stat-monthly">
            <div className="stat-icon">💰</div>
            <div className="stat-content">
              <p className="stat-label">Monthly Revenue</p>
              <p className="stat-value">₹{stats.totalMonthly.toLocaleString('en-IN')}</p>
            </div>
          </motion.div>

          {/* Yearly Revenue */}
          <motion.div className="stat-card yearly-card" layoutId="stat-yearly">
            <div className="stat-icon">📅</div>
            <div className="stat-content">
              <p className="stat-label">Yearly Revenue</p>
              <p className="stat-value">₹{stats.totalYearly.toLocaleString('en-IN')}</p>
            </div>
          </motion.div>

          {/* Done Count */}
          <motion.div className="stat-card done-card" layoutId="stat-done">
            <div className="stat-icon">✅</div>
            <div className="stat-content">
              <p className="stat-label">Revenue Entries</p>
              <p className="stat-value">{stats.revenueCount}</p>
            </div>
          </motion.div>

          {/* Expenses */}
          <motion.div className="stat-card expenses-card" layoutId="stat-expenses">
            <div className="stat-icon">📉</div>
            <div className="stat-content">
              <p className="stat-label">Expenses</p>
              <p className="stat-value">₹{Math.round(stats.totalExpenses).toLocaleString('en-IN')}</p>
            </div>
          </motion.div>

          {/* Monthly Revenue After Expenses */}
          <motion.div className="stat-card monthly-after-card" layoutId="stat-monthly-after">
            <div className="stat-icon">💵</div>
            <div className="stat-content">
              <p className="stat-label">Monthly Revenue After Expenses</p>
              <p className="stat-value">₹{Math.round(stats.monthlyAfterExpenses).toLocaleString('en-IN')}</p>
            </div>
          </motion.div>

          {/* Yearly Revenue After Expenses */}
          <motion.div className="stat-card yearly-after-card" layoutId="stat-yearly-after">
            <div className="stat-icon">🏦</div>
            <div className="stat-content">
              <p className="stat-label">Yearly Revenue After Expenses</p>
              <p className="stat-value">₹{Math.round(stats.yearlyAfterExpenses).toLocaleString('en-IN')}</p>
            </div>
          </motion.div>
        </motion.div>

        {/* Project Breakdown */}
        {revenues.length > 0 && Object.keys(stats.projectStats).length > 0 && (
          <motion.div className="projects-breakdown" variants={itemVariants}>
            <h3>💼 Project-wise Revenue</h3>
            <div className="project-stats-list">
              {Object.entries(stats.projectStats).map(([projectName, data], idx) => (
                <motion.div
                  key={projectName}
                  className="project-stat-item"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.1 }}
                >
                  <div className="project-name">
                    <span className="badge">{data.count}</span>
                    {projectName}
                  </div>
                  <div className="project-amount">
                    <span className="project-yearly">₹{data.yearly.toLocaleString('en-IN')}</span>
                    <span className="project-monthly">
                      (₹{Math.round(data.yearly / 12).toLocaleString('en-IN')}/mo)
                    </span>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Form Section */}
        {!showForm && !showDeleteModal && (
          <motion.div className="button-group" variants={itemVariants}>
            <motion.button
              className="add-revenue-btn"
              onClick={() => setShowForm(true)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              + ADD REVENUE
            </motion.button>

            <motion.button
              className="delete-bulk-btn"
              onClick={() => setShowDeleteModal(true)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              🗑️ DELETE PROJECT REVENUE
            </motion.button>
          </motion.div>
        )}

        {/* Delete Modal */}
        {showDeleteModal && (
          <motion.div
            className="delete-modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            onClick={() => setShowDeleteModal(false)}
          >
            <motion.div
              className="delete-modal"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              onClick={(e) => e.stopPropagation()}
            >
              <h2>🗑️ Delete Project Revenue</h2>
              <p className="modal-description">
                Select a project to delete ALL its revenue entries
              </p>

              <div className="form-group">
                <label>Select Project *</label>
                <select
                  value={deleteProjectId}
                  onChange={(e) => setDeleteProjectId(e.target.value)}
                >
                  <option value="">-- Choose a project --</option>
                  {projects && projects.length > 0 ? (
                    projects.map(project => (
                      <option key={project.id} value={project.id}>
                        {project.project_name}
                      </option>
                    ))
                  ) : (
                    <option disabled>No projects available</option>
                  )}
                </select>
              </div>

              {deleteProjectId && (
                <motion.div
                  className="delete-warning"
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  ⚠️ <strong>Warning:</strong> This will permanently delete all revenues for this project.
                  <br />This action CANNOT be undone!
                </motion.div>
              )}

              <div className="modal-buttons">
                <motion.button
                  className="confirm-delete-btn"
                  onClick={handleBulkDelete}
                  disabled={!deleteProjectId || loading}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  {loading ? '⏳ Deleting...' : '🗑️ DELETE ALL'}
                </motion.button>

                <motion.button
                  className="cancel-btn"
                  onClick={() => {
                    setShowDeleteModal(false)
                    setDeleteProjectId('')
                  }}
                  disabled={loading}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  Cancel
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}

        {showForm && (
          <motion.div className="revenue-form-container" variants={itemVariants}>
            <form onSubmit={handleSubmit} className="revenue-form">
              <h2>{editingRevenueId ? 'Edit Revenue Entry' : 'Add New Revenue Entry'}</h2>

              {/* Amount Input */}
              <div className="form-group">
                <label>Amount (₹)</label>
                <input
                  type="number"
                  name="amount"
                  value={formData.amount}
                  onChange={handleInputChange}
                  placeholder="Enter amount"
                  step="0.01"
                  required
                />
              </div>

              {/* Revenue Type */}
              <div className="form-group">
                <label>Revenue Type</label>
                <div className="radio-group">
                  <label>
                    <input
                      type="radio"
                      name="revenue_type"
                      value="monthly"
                      checked={formData.revenue_type === 'monthly'}
                      onChange={handleInputChange}
                    />
                    Monthly (×12 months)
                  </label>
                  <label>
                    <input
                      type="radio"
                      name="revenue_type"
                      value="yearly"
                      checked={formData.revenue_type === 'yearly'}
                      onChange={handleInputChange}
                    />
                    Yearly
                  </label>
                </div>
              </div>

              {/* Project Selection */}
              <div className="form-group">
                <label>Select Project *</label>
                <select
                  name="project_id"
                  value={formData.project_id}
                  onChange={handleInputChange}
                  required
                >
                  <option value="">-- Choose a project --</option>
                  {projects && projects.length > 0 ? (
                    projects.map(project => (
                      <option key={project.id} value={project.id}>
                        {project.project_name}
                      </option>
                    ))
                  ) : (
                    <option disabled>No projects available</option>
                  )}
                </select>
                {projects.length === 0 && (
                  <p style={{ color: '#ff6b6b', fontSize: '12px', marginTop: '5px' }}>
                    ⚠️ No projects found. Create a project first.
                  </p>
                )}
              </div>

              {/* Split Toggle */}
              <div className="form-group">
                <label className="split-toggle-label">
                  <input
                    type="checkbox"
                    checked={formData.isSplit}
                    onChange={handleSplitToggle}
                  />
                  Split 50-50 with {getUserCompany(user) === COMPANIES.GSK ? 'Digitrix Media' : 'GSK Core Tech'}
                </label>
                <p className="select-hint">
                  {formData.isSplit
                    ? '💡 This revenue will be shared 50-50 between both companies.'
                    : `💡 Unchecked — this revenue belongs entirely to ${companyName}.`}
                </p>
              </div>

              {/* Add Expenses Section */}
              <div className="expenses-section">
                <h3>Add Fields (Expenses)</h3>
                <div className="expense-input-group">
                  <input
                    type="text"
                    placeholder="e.g., Domain, Hosting"
                    value={newExpense.name}
                    onChange={(e) => setNewExpense(prev => ({ ...prev, name: e.target.value }))}
                  />
                  <input
                    type="number"
                    placeholder="Amount (₹)"
                    value={newExpense.amount}
                    onChange={(e) => setNewExpense(prev => ({ ...prev, amount: e.target.value }))}
                    step="0.01"
                  />
                  <motion.button
                    type="button"
                    onClick={handleAddExpense}
                    className="add-expense-btn"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    Add Field
                  </motion.button>
                </div>

                {/* Expenses List */}
                {expenses.length > 0 && (
                  <div className="expenses-list">
                    {expenses.map((exp, idx) => (
                      <motion.div key={idx} className="expense-item" layoutId={`expense-${idx}`}>
                        <div>
                          <span className="expense-name">{exp.name}</span>
                          <span className="expense-amount">₹{exp.amount.toLocaleString('en-IN')}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveExpense(idx)}
                          className="remove-btn"
                        >
                          ✕
                        </button>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>

              {/* Notes */}
              <div className="form-group">
                <label>Notes (Optional)</label>
                <textarea
                  name="notes"
                  value={formData.notes}
                  onChange={handleInputChange}
                  placeholder="Add any additional notes..."
                  rows="3"
                />
              </div>

              {/* Calculation Summary */}
              <motion.div className="calculation-summary" layoutId="calculation">
                <div className="summary-row">
                  <span>Base Amount ({formData.revenue_type === 'monthly' ? 'Monthly' : 'Yearly'}):</span>
                  <span className="amount">₹{totals.base.toLocaleString('en-IN')}</span>
                </div>
                <div className="summary-row">
                  <span>Total Expenses:</span>
                  <span className="amount negative">-₹{totals.expenses.toLocaleString('en-IN')}</span>
                </div>
                <div className="summary-row">
                  <span>Calculated Total:</span>
                  <span className="amount">₹{totals.calculated.toLocaleString('en-IN')}</span>
                </div>

                <div className="summary-divider"></div>

                {/* Yearly and Monthly Display */}
                {formData.revenue_type === 'monthly' ? (
                  <>
                    <div className="summary-row highlight">
                      <span>📅 Yearly Total:</span>
                      <span className="amount">₹{totals.yearly.toLocaleString('en-IN')}</span>
                    </div>
                    <div className="summary-row highlight">
                      <span>📊 Monthly Average:</span>
                      <span className="amount">₹{totals.monthly.toLocaleString('en-IN')}</span>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="summary-row highlight">
                      <span>📅 Yearly Total:</span>
                      <span className="amount">₹{totals.yearly.toLocaleString('en-IN')}</span>
                    </div>
                    <div className="summary-row highlight">
                      <span>📊 Monthly Average:</span>
                      <span className="amount">₹{totals.monthly.toLocaleString('en-IN')}</span>
                    </div>
                  </>
                )}

                <div className="summary-divider"></div>

                {/* Yearly Split */}
                <div className="summary-section-title">💰 Yearly Split (50-50):</div>
                <div className="summary-row split">
                  <span>Digitrix Media (Yearly):</span>
                  <span className="amount digitrix">₹{totals.digitrix_yearly.toLocaleString('en-IN')}</span>
                </div>
                <div className="summary-row split">
                  <span>GSK Core Tech (Yearly):</span>
                  <span className="amount gsk">₹{totals.gsk_yearly.toLocaleString('en-IN')}</span>
                </div>

                <div className="summary-divider"></div>

                {/* Monthly Split */}
                <div className="summary-section-title">📈 Monthly Split (50-50):</div>
                <div className="summary-row split">
                  <span>Digitrix Media (Monthly):</span>
                  <span className="amount digitrix">₹{totals.digitrix_monthly.toLocaleString('en-IN')}</span>
                </div>
                <div className="summary-row split">
                  <span>GSK Core Tech (Monthly):</span>
                  <span className="amount gsk">₹{totals.gsk_monthly.toLocaleString('en-IN')}</span>
                </div>
              </motion.div>

              {/* Form Buttons */}
              <div className="form-buttons">
                <motion.button
                  type="submit"
                  className="submit-btn"
                  disabled={loading}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  {loading ? '⏳ Saving...' : editingRevenueId ? '✓ SAVE CHANGES' : '✓ DONE'}
                </motion.button>
                <motion.button
                  type="button"
                  className="cancel-btn"
                  onClick={() => {
                    setShowForm(false)
                    resetForm()
                  }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  Cancel
                </motion.button>
              </div>
            </form>
          </motion.div>
        )}

        {/* Revenues List */}
        {revenues.length > 0 && (
          <motion.div className="revenues-section" variants={itemVariants}>
            <h2>Recent Revenue Entries</h2>
            <div className="revenues-grid">
              {revenues.map((revenue, idx) => {
                const monthlyAmount = revenue.revenue_type === 'monthly'
                  ? revenue.amount
                  : revenue.calculated_total / 12
                const yearlyAmount = revenue.calculated_total
                const digitrixYearlyShare = revenue.digitrix_share ?? (revenue.is_split === false ? 0 : yearlyAmount * 0.5)
                const gskYearlyShare = revenue.gsk_share ?? (revenue.is_split === false ? 0 : yearlyAmount * 0.5)
                const digitrixMonthlyShare = digitrixYearlyShare / 12
                const gskMonthlyShare = gskYearlyShare / 12

                return (
                  <motion.div
                    key={revenue.id || idx}
                    className="revenue-card"
                    layoutId={`revenue-${revenue.id}`}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.1 }}
                  >
                    <div className="revenue-card-header">
                      <div className="header-left">
                        <h3>{revenue.project_name || 'N/A'}</h3>
                        <span className="revenue-badge">{revenue.revenue_type.toUpperCase()}</span>
                      </div>
                      <div className="header-actions">
                        <motion.button
                          className="edit-revenue-btn"
                          onClick={() => handleEditRevenue(revenue)}
                          disabled={loading}
                          whileHover={{ scale: 1.15 }}
                          whileTap={{ scale: 0.9 }}
                          title="Edit this revenue entry"
                        >
                          ✏️
                        </motion.button>
                        <motion.button
                          className="delete-revenue-btn"
                          onClick={() => handleDeleteRevenue(revenue.id)}
                          disabled={loading}
                          whileHover={{ scale: 1.15 }}
                          whileTap={{ scale: 0.9 }}
                          title="Delete this revenue entry and all associated data"
                        >
                          🗑️
                        </motion.button>
                      </div>
                    </div>

                    <div className="revenue-details">
                      <div className="detail-row">
                        <span>Base Amount ({revenue.revenue_type === 'monthly' ? 'Monthly' : 'Yearly'}):</span>
                        <strong>₹{revenue.amount.toLocaleString('en-IN')}</strong>
                      </div>

                      {revenue.total_expenses > 0 && (
                        <div className="detail-row">
                          <span>Expenses:</span>
                          <strong className="negative">-₹{revenue.total_expenses.toLocaleString('en-IN')}</strong>
                        </div>
                      )}

                      {revenue.revenue_type === 'monthly' ? (
                        <div className="detail-row highlight calculation-text">
                          <span>📊 Calculation:</span>
                          <strong>₹{revenue.amount.toLocaleString('en-IN')} × 12 = ₹{yearlyAmount.toLocaleString('en-IN')}</strong>
                        </div>
                      ) : (
                        <div className="detail-row highlight calculation-text">
                          <span>📊 Monthly Avg:</span>
                          <strong>₹{yearlyAmount.toLocaleString('en-IN')} ÷ 12 = ₹{Math.round(monthlyAmount).toLocaleString('en-IN')}</strong>
                        </div>
                      )}

                      <div className="summary-divider"></div>

                      {/* Yearly Split */}
                      <div className="split-section-title">
                        💰 Yearly {revenue.is_split === false ? '(Not Split)' : 'Split (50-50)'}:
                      </div>
                      <div className="split-row">
                        <div className="split-item digitrix">
                          <span>Digitrix (Yearly)</span>
                          <strong>₹{Math.round(digitrixYearlyShare).toLocaleString('en-IN')}</strong>
                        </div>
                        <div className="split-item gsk">
                          <span>GSK (Yearly)</span>
                          <strong>₹{Math.round(gskYearlyShare).toLocaleString('en-IN')}</strong>
                        </div>
                      </div>

                      <div className="summary-divider"></div>

                      {/* Monthly Split */}
                      <div className="split-section-title">
                        📈 Monthly {revenue.is_split === false ? '(Not Split)' : 'Split (50-50)'}:
                      </div>
                      <div className="split-row">
                        <div className="split-item digitrix">
                          <span>Digitrix (Monthly)</span>
                          <strong>₹{Math.round(digitrixMonthlyShare).toLocaleString('en-IN')}</strong>
                        </div>
                        <div className="split-item gsk">
                          <span>GSK (Monthly)</span>
                          <strong>₹{Math.round(gskMonthlyShare).toLocaleString('en-IN')}</strong>
                        </div>
                      </div>
                    </div>

                    {revenue.notes && <p className="revenue-notes">{revenue.notes}</p>}
                  </motion.div>
                )
              })}
            </div>
          </motion.div>
        )}

        {revenues.length === 0 && !showForm && (
          <motion.div className="empty-state" variants={itemVariants}>
            <div className="empty-icon">💼</div>
            <h3>No revenue entries yet</h3>
            <p>Click "ADD REVENUE" to create your first entry</p>
          </motion.div>
        )}
      </motion.div>
    </motion.div>
  )
}

export default CompanyRevenue
