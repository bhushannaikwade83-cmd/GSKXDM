import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  generateQuotationPDF,
  generateInvoicePDF,
  generateAgreementPDF,
  buildAgreementTemplate,
} from '../lib/pdfGenerator'
import './DocumentsPage.css'

const emptyItem = () => ({ description: '', amount: '' })

function LineItemsEditor({ items, onChange }) {
  const updateItem = (index, field, value) => {
    const next = items.map((item, i) => (i === index ? { ...item, [field]: value } : item))
    onChange(next)
  }

  const addItem = () => onChange([...items, emptyItem()])
  const removeItem = (index) => onChange(items.filter((_, i) => i !== index))

  return (
    <div className="line-items">
      <div className="line-items-header">
        <span>Description</span>
        <span>Amount (₹)</span>
        <span></span>
      </div>
      {items.map((item, index) => (
        <div className="line-item-row" key={index}>
          <input
            type="text"
            placeholder="e.g., Website design & development"
            value={item.description}
            onChange={(e) => updateItem(index, 'description', e.target.value)}
          />
          <input
            type="number"
            placeholder="0.00"
            value={item.amount}
            onChange={(e) => updateItem(index, 'amount', e.target.value)}
          />
          <button
            type="button"
            className="remove-item-btn"
            onClick={() => removeItem(index)}
            disabled={items.length === 1}
            title="Remove line"
          >
            ✕
          </button>
        </div>
      ))}
      <button type="button" className="add-item-btn" onClick={addItem}>
        + Add Line Item
      </button>
    </div>
  )
}

function QuotationForm({ company }) {
  const [form, setForm] = useState({
    clientName: '',
    clientCompany: '',
    contact: '',
    projectName: '',
    validityDays: '15',
    notes: '',
  })
  const [items, setItems] = useState([emptyItem()])
  const [generating, setGenerating] = useState(false)
  const [status, setStatus] = useState(null)

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.clientName.trim()) {
      setStatus({ type: 'error', message: 'Client name is required.' })
      return
    }
    const validItems = items.filter((i) => i.description.trim())
    if (validItems.length === 0) {
      setStatus({ type: 'error', message: 'Add at least one line item.' })
      return
    }

    setGenerating(true)
    setStatus(null)
    try {
      const { fileName } = await generateQuotationPDF({ company, ...form, items })
      setStatus({ type: 'success', message: `Downloaded ${fileName}` })
    } catch (error) {
      setStatus({ type: 'error', message: 'Failed to generate quotation PDF.' })
    } finally {
      setGenerating(false)
    }
  }

  return (
    <form className="doc-form" onSubmit={handleSubmit}>
      <div className="form-row">
        <div className="form-group half">
          <label>Client Name *</label>
          <input type="text" name="clientName" value={form.clientName} onChange={handleChange} placeholder="e.g., John Doe" />
        </div>
        <div className="form-group half">
          <label>Client Company</label>
          <input type="text" name="clientCompany" value={form.clientCompany} onChange={handleChange} placeholder="e.g., Acme Inc" />
        </div>
      </div>
      <div className="form-row">
        <div className="form-group half">
          <label>Contact (Email/Phone)</label>
          <input type="text" name="contact" value={form.contact} onChange={handleChange} placeholder="john@company.com" />
        </div>
        <div className="form-group half">
          <label>Project Name</label>
          <input type="text" name="projectName" value={form.projectName} onChange={handleChange} placeholder="e.g., E-commerce Platform" />
        </div>
      </div>

      <div className="form-group full">
        <label>Line Items *</label>
        <LineItemsEditor items={items} onChange={setItems} />
      </div>

      <div className="form-row">
        <div className="form-group half">
          <label>Validity (days)</label>
          <input type="number" name="validityDays" value={form.validityDays} onChange={handleChange} />
        </div>
      </div>

      <div className="form-group full">
        <label>Notes</label>
        <textarea name="notes" value={form.notes} onChange={handleChange} rows="3" placeholder="Any additional terms or notes..." />
      </div>

      {status && <p className={`doc-status ${status.type}`}>{status.message}</p>}

      <button type="submit" className="btn-submit" disabled={generating}>
        {generating ? 'Generating...' : '📄 Download Quotation PDF'}
      </button>
    </form>
  )
}

function InvoiceForm({ company }) {
  const [form, setForm] = useState({
    clientName: '',
    clientCompany: '',
    contact: '',
    projectName: '',
    gstPercent: '18',
    dueDate: '',
    notes: '',
  })
  const [items, setItems] = useState([emptyItem()])
  const [generating, setGenerating] = useState(false)
  const [status, setStatus] = useState(null)

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.clientName.trim()) {
      setStatus({ type: 'error', message: 'Client name is required.' })
      return
    }
    const validItems = items.filter((i) => i.description.trim())
    if (validItems.length === 0) {
      setStatus({ type: 'error', message: 'Add at least one line item.' })
      return
    }

    setGenerating(true)
    setStatus(null)
    try {
      const { fileName } = await generateInvoicePDF({ company, ...form, items })
      setStatus({ type: 'success', message: `Downloaded ${fileName}` })
    } catch (error) {
      setStatus({ type: 'error', message: 'Failed to generate invoice PDF.' })
    } finally {
      setGenerating(false)
    }
  }

  return (
    <form className="doc-form" onSubmit={handleSubmit}>
      <div className="form-row">
        <div className="form-group half">
          <label>Client Name *</label>
          <input type="text" name="clientName" value={form.clientName} onChange={handleChange} placeholder="e.g., John Doe" />
        </div>
        <div className="form-group half">
          <label>Client Company</label>
          <input type="text" name="clientCompany" value={form.clientCompany} onChange={handleChange} placeholder="e.g., Acme Inc" />
        </div>
      </div>
      <div className="form-row">
        <div className="form-group half">
          <label>Contact (Email/Phone)</label>
          <input type="text" name="contact" value={form.contact} onChange={handleChange} placeholder="john@company.com" />
        </div>
        <div className="form-group half">
          <label>Project Name</label>
          <input type="text" name="projectName" value={form.projectName} onChange={handleChange} placeholder="e.g., E-commerce Platform" />
        </div>
      </div>

      <div className="form-group full">
        <label>Line Items *</label>
        <LineItemsEditor items={items} onChange={setItems} />
      </div>

      <div className="form-row">
        <div className="form-group half">
          <label>GST (%)</label>
          <input type="number" name="gstPercent" value={form.gstPercent} onChange={handleChange} placeholder="0 for no GST" />
        </div>
        <div className="form-group half">
          <label>Due Date</label>
          <input type="date" name="dueDate" value={form.dueDate} onChange={handleChange} />
        </div>
      </div>

      <div className="form-group full">
        <label>Notes</label>
        <textarea name="notes" value={form.notes} onChange={handleChange} rows="3" placeholder="Payment instructions, bank details, etc." />
      </div>

      {status && <p className={`doc-status ${status.type}`}>{status.message}</p>}

      <button type="submit" className="btn-submit" disabled={generating}>
        {generating ? 'Generating...' : '📄 Download Invoice PDF'}
      </button>
    </form>
  )
}

function AgreementForm({ company }) {
  const [form, setForm] = useState({
    clientName: '',
    clientCompany: '',
    projectName: '',
    scope: '',
    amount: '',
    timeline: '',
    startDate: '',
    paymentTerms: '',
  })
  const [agreementText, setAgreementText] = useState('')
  const [generating, setGenerating] = useState(false)
  const [status, setStatus] = useState(null)

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }))

  const handleLoadTemplate = () => {
    setAgreementText(buildAgreementTemplate({ company, ...form }))
    setStatus(null)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!agreementText.trim()) {
      setStatus({ type: 'error', message: 'Load the template first, then review/edit it before generating.' })
      return
    }

    setGenerating(true)
    setStatus(null)
    try {
      const { fileName } = await generateAgreementPDF({ company, agreementText })
      setStatus({ type: 'success', message: `Downloaded ${fileName}` })
    } catch (error) {
      setStatus({ type: 'error', message: 'Failed to generate agreement PDF.' })
    } finally {
      setGenerating(false)
    }
  }

  return (
    <form className="doc-form" onSubmit={handleSubmit}>
      <div className="form-row">
        <div className="form-group half">
          <label>Client Name</label>
          <input type="text" name="clientName" value={form.clientName} onChange={handleChange} placeholder="e.g., John Doe" />
        </div>
        <div className="form-group half">
          <label>Client Company</label>
          <input type="text" name="clientCompany" value={form.clientCompany} onChange={handleChange} placeholder="e.g., Acme Inc" />
        </div>
      </div>
      <div className="form-row">
        <div className="form-group half">
          <label>Project Name</label>
          <input type="text" name="projectName" value={form.projectName} onChange={handleChange} placeholder="e.g., E-commerce Platform" />
        </div>
        <div className="form-group half">
          <label>Total Amount (₹)</label>
          <input type="number" name="amount" value={form.amount} onChange={handleChange} placeholder="0.00" />
        </div>
      </div>
      <div className="form-row">
        <div className="form-group half">
          <label>Timeline</label>
          <input type="text" name="timeline" value={form.timeline} onChange={handleChange} placeholder="e.g., 8 weeks" />
        </div>
        <div className="form-group half">
          <label>Start Date</label>
          <input type="date" name="startDate" value={form.startDate} onChange={handleChange} />
        </div>
      </div>
      <div className="form-group full">
        <label>Payment Terms</label>
        <input type="text" name="paymentTerms" value={form.paymentTerms} onChange={handleChange} placeholder="e.g., 50% advance, 50% on delivery" />
      </div>
      <div className="form-group full">
        <label>Scope of Work</label>
        <textarea name="scope" value={form.scope} onChange={handleChange} rows="3" placeholder="Describe what will be delivered..." />
      </div>

      <button type="button" className="btn-cancel" onClick={handleLoadTemplate}>
        ↻ Load / Refresh Template Below
      </button>

      <div className="form-group full">
        <label>Agreement Text (editable before generating)</label>
        <textarea
          className="agreement-editor"
          value={agreementText}
          onChange={(e) => setAgreementText(e.target.value)}
          rows="18"
          placeholder="Click 'Load / Refresh Template' above to generate starter text, then edit as needed..."
        />
      </div>

      {status && <p className={`doc-status ${status.type}`}>{status.message}</p>}

      <button type="submit" className="btn-submit" disabled={generating}>
        {generating ? 'Generating...' : '📄 Download Agreement PDF'}
      </button>
    </form>
  )
}

function DocumentsPage({ selectedCompany, onBack }) {
  const [activeTab, setActiveTab] = useState('quotation')

  const tabs = [
    { id: 'quotation', label: '📋 Quotation' },
    { id: 'invoice', label: '🧾 Invoice / Bill' },
    { id: 'agreement', label: '📝 Agreement' },
  ]

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } },
  }
  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
  }

  return (
    <motion.div className="documents-page" variants={containerVariants} initial="hidden" animate="visible">
      <div className="page-bg">
        <motion.div className="bg-blob blob-1" animate={{ y: [0, 40, 0], x: [0, 30, 0] }} transition={{ duration: 25, repeat: Infinity }} />
        <motion.div className="bg-blob blob-2" animate={{ y: [0, -40, 0], x: [0, -30, 0] }} transition={{ duration: 30, repeat: Infinity }} />
      </div>

      <motion.header className="documents-header" variants={itemVariants}>
        <div className="header-content">
          <motion.button className="back-button" onClick={onBack} whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.95 }}>
            ← Back
          </motion.button>
          <h1>Billing & Documents</h1>
          <p>Generate quotations, invoices, and agreements as downloadable PDFs</p>
        </div>
      </motion.header>

      <motion.main className="documents-content" variants={itemVariants}>
        <div className="doc-tabs">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              className={`doc-tab ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
              type="button"
            >
              {tab.label}
            </button>
          ))}
        </div>

        <motion.div className="form-container" variants={itemVariants}>
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.25 }}
            >
              {activeTab === 'quotation' && <QuotationForm company={selectedCompany} />}
              {activeTab === 'invoice' && <InvoiceForm company={selectedCompany} />}
              {activeTab === 'agreement' && <AgreementForm company={selectedCompany} />}
            </motion.div>
          </AnimatePresence>
        </motion.div>
      </motion.main>
    </motion.div>
  )
}

export default DocumentsPage
