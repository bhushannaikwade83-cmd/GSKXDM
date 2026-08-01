import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { supabase } from '../lib/supabase'
import { getUserCompany, COMPANIES } from '../lib/supabaseAuth'
import './ExpensesPage.css'

function ExpensesPage({ user, selectedCompany, onBack }) {
  const [projects, setProjects] = useState([])
  const [revenues, setRevenues] = useState([])
  const [expenseRecords, setExpenseRecords] = useState({})
  const [editingProjectId, setEditingProjectId] = useState(null)
  const [formData, setFormData] = useState({ paymentReceived: false, amountReceived: '', expenseAmount: '', notes: '' })
  const [loading, setLoading] = useState(false)
  const [companyName, setCompanyName] = useState('')

  const company = getUserCompany(user) || selectedCompany

  useEffect(() => {
    setCompanyName(company === COMPANIES.GSK ? 'GSK Core Tech LLP' : 'Digitrix Media PVT LTD')
    fetchAll()
  }, [user, selectedCompany])

  const fetchAll = async () => {
    setLoading(true)
    const projectsTable = company === COMPANIES.DIGITRIX ? 'digitrix_projects' : 'gsk_projects'
    const revenueTable = company === COMPANIES.DIGITRIX ? 'digitrix_revenue' : 'gsk_revenue'
    const expensesTable = company === COMPANIES.DIGITRIX ? 'digitrix_project_expenses' : 'gsk_project_expenses'

    // Each fetch fails independently — a missing/broken expenses table
    // (e.g. the CREATE_PROJECT_EXPENSES_TABLES.sql migration hasn't been
    // run yet) shouldn't stop projects/revenue from loading.
    try {
      const { data, error } = await supabase
        .from(projectsTable)
        .select('id, project_name')
        .order('created_at', { ascending: false })
      if (error) throw error
      setProjects(data || [])
    } catch (error) {
      console.error('Error fetching projects:', error)
    }

    try {
      const { data, error } = await supabase
        .from(revenueTable)
        .select('project_id, calculated_total, digitrix_share, gsk_share, is_split')
      if (error) throw error
      setRevenues(data || [])
    } catch (error) {
      console.error('Error fetching revenues:', error)
    }

    try {
      const { data, error } = await supabase.from(expensesTable).select('*')
      if (error) throw error
      const byProject = {}
      ;(data || []).forEach(rec => {
        byProject[rec.project_id] = rec
      })
      setExpenseRecords(byProject)
    } catch (error) {
      console.error(`Error fetching project expenses (has ${expensesTable} been created yet?):`, error)
      setExpenseRecords({})
    }

    setLoading(false)
  }

  // This company's own share of a revenue entry (respects the split toggle)
  const ownShareOf = (rev) => {
    const share = company === COMPANIES.DIGITRIX ? rev.digitrix_share : rev.gsk_share
    return share ?? rev.calculated_total ?? 0
  }

  const ownRevenueFor = (projectId) => {
    return revenues
      .filter(rev => String(rev.project_id) === String(projectId))
      .reduce((sum, rev) => sum + ownShareOf(rev), 0)
  }

  // How much of this project's revenue share hasn't been received yet
  const pendingFor = (revenueShare, amountReceived) => revenueShare - (parseFloat(amountReceived) || 0)

  // What's left after expenses are paid out of what's been received
  const availableBalanceFor = (amountReceived, expenseAmount) =>
    (parseFloat(amountReceived) || 0) - (parseFloat(expenseAmount) || 0)

  const openForm = (project) => {
    const existing = expenseRecords[project.id]
    setFormData({
      paymentReceived: existing?.payment_received || false,
      amountReceived: existing?.amount_received ?? '',
      expenseAmount: existing?.expense_amount ?? '',
      notes: existing?.notes || ''
    })
    setEditingProjectId(project.id)
  }

  const closeForm = () => {
    setEditingProjectId(null)
    setFormData({ paymentReceived: false, amountReceived: '', expenseAmount: '', notes: '' })
  }

  const handleSave = async (project) => {
    setLoading(true)
    try {
      const expensesTable = company === COMPANIES.DIGITRIX ? 'digitrix_project_expenses' : 'gsk_project_expenses'

      const payload = {
        project_id: project.id,
        project_name: project.project_name,
        payment_received: formData.paymentReceived,
        amount_received: parseFloat(formData.amountReceived) || 0,
        expense_amount: parseFloat(formData.expenseAmount) || 0,
        notes: formData.notes
      }

      const { error } = await supabase
        .from(expensesTable)
        .upsert(payload, { onConflict: 'project_id' })

      if (error) throw error

      await fetchAll()
      closeForm()
    } catch (error) {
      console.error('Error saving project expense:', error)
      alert('❌ Error saving: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  const totals = projects.reduce(
    (acc, project) => {
      const record = expenseRecords[project.id]
      acc.revenue += ownRevenueFor(project.id)
      acc.received += record?.amount_received || 0
      acc.expense += record?.expense_amount || 0
      return acc
    },
    { revenue: 0, received: 0, expense: 0 }
  )
  totals.pending = totals.revenue - totals.received

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.08 } }
  }
  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5 } }
  }

  return (
    <motion.div className="expenses-page" variants={containerVariants} initial="hidden" animate="visible">
      <motion.div className="expenses-header" variants={itemVariants}>
        <button onClick={onBack} className="back-button">← Back</button>
        <h1>📉 Project Expenses</h1>
        <p className="company-label">{companyName}</p>
      </motion.div>

      <motion.div className="expenses-main" variants={itemVariants}>
        <motion.div className="expenses-totals" variants={itemVariants}>
          <div className="total-card">
            <span className="total-label">Total Revenue (Your Share)</span>
            <span className="total-value revenue">₹{Math.round(totals.revenue).toLocaleString('en-IN')}</span>
          </div>
          <div className="total-card">
            <span className="total-label">Total Received</span>
            <span className="total-value received">₹{Math.round(totals.received).toLocaleString('en-IN')}</span>
          </div>
          <div className="total-card">
            <span className="total-label">Total Expenses</span>
            <span className="total-value expense">₹{Math.round(totals.expense).toLocaleString('en-IN')}</span>
          </div>
          <div className="total-card">
            <span className="total-label">Total Pending</span>
            <span className="total-value pending">₹{Math.round(totals.pending).toLocaleString('en-IN')}</span>
          </div>
        </motion.div>

        <motion.div className="project-expense-list" variants={itemVariants}>
          {projects.length === 0 && (
            <div className="empty-state">
              <p>No projects found for {companyName}.</p>
            </div>
          )}

          {projects.map(project => {
            const record = expenseRecords[project.id]
            const revenueShare = ownRevenueFor(project.id)
            const isEditing = editingProjectId === project.id

            return (
              <motion.div key={project.id} className="project-expense-row" variants={itemVariants}>
                <div className="row-main">
                  <div className="row-info">
                    <h3>{project.project_name}</h3>
                    <span className="row-revenue">Revenue: ₹{Math.round(revenueShare).toLocaleString('en-IN')}</span>
                  </div>

                  <div className="row-status">
                    <span className={`status-pill ${record?.payment_received ? 'received' : 'pending'}`}>
                      {record?.payment_received ? `✅ Received ₹${Math.round(record.amount_received || 0).toLocaleString('en-IN')}` : '⏳ Not Received'}
                    </span>
                    <span className="status-pill expense">
                      💸 Expense ₹{Math.round(record?.expense_amount || 0).toLocaleString('en-IN')}
                    </span>
                    <span className="status-pill pending-amount">
                      ⏱️ Pending ₹{Math.round(pendingFor(revenueShare, record?.amount_received)).toLocaleString('en-IN')}
                    </span>
                    <span className="status-pill balance">
                      🏦 Balance ₹{Math.round(availableBalanceFor(record?.amount_received, record?.expense_amount)).toLocaleString('en-IN')}
                    </span>
                  </div>

                  <motion.button
                    className="add-edit-btn"
                    onClick={() => (isEditing ? closeForm() : openForm(project))}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    {isEditing ? 'Close' : record ? 'Edit' : '+ Add'}
                  </motion.button>
                </div>

                {isEditing && (
                  <motion.div
                    className="row-form"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                  >
                    <label className="payment-toggle-label">
                      <input
                        type="checkbox"
                        checked={formData.paymentReceived}
                        onChange={(e) => setFormData(prev => ({ ...prev, paymentReceived: e.target.checked }))}
                      />
                      Payment Received
                    </label>

                    <div className="row-form-fields">
                      <div className="form-group">
                        <label>Amount Received (₹)</label>
                        <input
                          type="number"
                          value={formData.amountReceived}
                          onChange={(e) => setFormData(prev => ({ ...prev, amountReceived: e.target.value }))}
                          placeholder="0.00"
                          disabled={!formData.paymentReceived}
                        />
                      </div>
                      <div className="form-group">
                        <label>Expense Amount (₹)</label>
                        <input
                          type="number"
                          value={formData.expenseAmount}
                          onChange={(e) => setFormData(prev => ({ ...prev, expenseAmount: e.target.value }))}
                          placeholder="0.00"
                        />
                      </div>
                    </div>

                    <div className="live-calc-summary">
                      <div className="live-calc-item pending">
                        <span>⏱️ Pending (Revenue − Received)</span>
                        <strong>₹{Math.round(pendingFor(revenueShare, formData.amountReceived)).toLocaleString('en-IN')}</strong>
                      </div>
                      <div className="live-calc-item balance">
                        <span>🏦 Available Balance (Received − Expense)</span>
                        <strong>₹{Math.round(availableBalanceFor(formData.amountReceived, formData.expenseAmount)).toLocaleString('en-IN')}</strong>
                      </div>
                    </div>

                    <div className="form-group">
                      <label>Notes</label>
                      <textarea
                        value={formData.notes}
                        onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                        rows="2"
                        placeholder="Optional notes..."
                      />
                    </div>

                    <div className="row-form-buttons">
                      <motion.button
                        className="save-btn"
                        onClick={() => handleSave(project)}
                        disabled={loading}
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.97 }}
                      >
                        {loading ? 'Saving...' : '✓ Save'}
                      </motion.button>
                      <motion.button
                        className="cancel-btn"
                        onClick={closeForm}
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.97 }}
                      >
                        Cancel
                      </motion.button>
                    </div>
                  </motion.div>
                )}
              </motion.div>
            )
          })}
        </motion.div>
      </motion.div>
    </motion.div>
  )
}

export default ExpensesPage
