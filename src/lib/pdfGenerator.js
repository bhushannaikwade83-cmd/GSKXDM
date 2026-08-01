import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'

export const COMPANY_INFO = {
  gsk_core_tech: {
    name: 'GSK Core Tech LLP',
    logo: '/gsk-logo.jpeg',
    logoFormat: 'JPEG',
    color: [255, 107, 53],
    address: 'Add your registered business address here',
    email: 'contact@gskcoretech.com',
    phone: '+91 00000 00000',
  },
  digitrix_media: {
    name: 'Digitrix Media PVT LTD',
    logo: '/digitrix-logo.png',
    logoFormat: 'PNG',
    color: [131, 56, 236],
    address: 'Add your registered business address here',
    email: 'digitrixmedia05@gmail.com',
    phone: '+91 00000 00000',
  },
}

function getCompanyInfo(company) {
  return COMPANY_INFO[company] || COMPANY_INFO.gsk_core_tech
}

async function loadImageAsDataURL(url) {
  const res = await fetch(url)
  if (!res.ok) throw new Error('Logo not found')
  const blob = await res.blob()
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onloadend = () => resolve(reader.result)
    reader.onerror = reject
    reader.readAsDataURL(blob)
  })
}

export function generateDocNumber(prefix) {
  const date = new Date()
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  const rand = Math.floor(1000 + Math.random() * 9000)
  return `${prefix}-${y}${m}${d}-${rand}`
}

export function formatCurrency(amount) {
  const n = parseFloat(amount) || 0
  return `Rs. ${n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

export function formatDate(dateInput) {
  const d = dateInput ? new Date(dateInput) : new Date()
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
}

async function drawLetterhead(doc, company, title, docNumber, dateStr) {
  const info = getCompanyInfo(company)
  const pageWidth = doc.internal.pageSize.getWidth()

  doc.setFillColor(...info.color)
  doc.rect(0, 0, pageWidth, 32, 'F')

  try {
    const logoData = await loadImageAsDataURL(info.logo)
    doc.addImage(logoData, info.logoFormat, 14, 6, 20, 20)
  } catch (e) {
    // Logo is a nice-to-have; skip silently if it can't be loaded
  }

  doc.setTextColor(255, 255, 255)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(15)
  doc.text(info.name, 40, 14)
  doc.setFontSize(9)
  doc.setFont('helvetica', 'normal')
  doc.text(info.address, 40, 20)
  doc.text(`${info.email}  |  ${info.phone}`, 40, 25)

  doc.setTextColor(30, 30, 30)
  doc.setFontSize(20)
  doc.setFont('helvetica', 'bold')
  doc.text(title, pageWidth - 14, 44, { align: 'right' })

  doc.setFontSize(10)
  doc.setFont('helvetica', 'normal')
  doc.text(`No: ${docNumber}`, pageWidth - 14, 51, { align: 'right' })
  doc.text(`Date: ${dateStr}`, pageWidth - 14, 56, { align: 'right' })

  return 68
}

function drawBillTo(doc, startY, { clientName, clientCompany, contact }) {
  doc.setFontSize(9)
  doc.setFont('helvetica', 'bold')
  doc.setTextColor(120, 120, 120)
  doc.text('BILL TO', 14, startY)

  doc.setFontSize(12)
  doc.setFont('helvetica', 'bold')
  doc.setTextColor(30, 30, 30)
  doc.text(clientName || '-', 14, startY + 7)

  doc.setFontSize(10)
  doc.setFont('helvetica', 'normal')
  doc.setTextColor(80, 80, 80)
  doc.text(clientCompany || '', 14, startY + 13)
  doc.text(contact || '', 14, startY + 19)

  return startY + 26
}

function buildItemsTable(doc, startY, items, color) {
  const rows = items
    .filter((i) => (i.description || '').trim().length > 0)
    .map((i, idx) => [
      String(idx + 1),
      i.description,
      formatCurrency(i.amount),
    ])

  autoTable(doc, {
    startY,
    head: [['#', 'Description', 'Amount']],
    body: rows,
    theme: 'grid',
    headStyles: { fillColor: color, textColor: 255, fontStyle: 'bold' },
    columnStyles: {
      0: { cellWidth: 12, halign: 'center' },
      2: { cellWidth: 40, halign: 'right' },
    },
    styles: { fontSize: 10, cellPadding: 5 },
  })

  return doc.lastAutoTable.finalY
}

function sumItems(items) {
  return items.reduce((sum, i) => sum + (parseFloat(i.amount) || 0), 0)
}

function drawTotals(doc, startY, totals, color) {
  const pageWidth = doc.internal.pageSize.getWidth()
  let y = startY + 10
  const labelX = pageWidth - 70
  const valueX = pageWidth - 14

  doc.setFontSize(10)
  doc.setFont('helvetica', 'normal')
  doc.setTextColor(80, 80, 80)

  totals.slice(0, -1).forEach((row) => {
    doc.text(row.label, labelX, y)
    doc.text(row.value, valueX, y, { align: 'right' })
    y += 6
  })

  const grand = totals[totals.length - 1]
  doc.setFillColor(...color)
  doc.rect(labelX - 6, y - 5, valueX - labelX + 12, 10, 'F')
  doc.setTextColor(255, 255, 255)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(12)
  doc.text(grand.label, labelX, y + 2)
  doc.text(grand.value, valueX, y + 2, { align: 'right' })

  return y + 12
}

function drawFooter(doc, startY, notes) {
  const pageWidth = doc.internal.pageSize.getWidth()
  const pageHeight = doc.internal.pageSize.getHeight()
  let y = startY

  if (notes && notes.trim()) {
    doc.setFontSize(9)
    doc.setFont('helvetica', 'bold')
    doc.setTextColor(120, 120, 120)
    doc.text('NOTES', 14, y)
    doc.setFont('helvetica', 'normal')
    doc.setTextColor(80, 80, 80)
    const lines = doc.splitTextToSize(notes, pageWidth - 28)
    doc.text(lines, 14, y + 6)
  }

  doc.setFontSize(8)
  doc.setTextColor(150, 150, 150)
  doc.text('This is a system-generated document.', pageWidth / 2, pageHeight - 12, { align: 'center' })
}

/**
 * Generate a Quotation PDF and trigger a download.
 */
export async function generateQuotationPDF({ company, clientName, clientCompany, contact, projectName, items, validityDays, notes }) {
  const info = getCompanyInfo(company)
  const doc = new jsPDF()
  const docNumber = generateDocNumber('QTN')
  const dateStr = formatDate()

  let y = await drawLetterhead(doc, company, 'QUOTATION', docNumber, dateStr)
  y = drawBillTo(doc, y, { clientName, clientCompany, contact })

  if (projectName) {
    doc.setFontSize(9)
    doc.setFont('helvetica', 'bold')
    doc.setTextColor(120, 120, 120)
    doc.text('PROJECT', 120, y - 26)
    doc.setFontSize(11)
    doc.setFont('helvetica', 'normal')
    doc.setTextColor(30, 30, 30)
    doc.text(projectName, 120, y - 19)
  }

  const tableEndY = buildItemsTable(doc, y, items, info.color)
  const total = sumItems(items)

  const totalsEndY = drawTotals(
    doc,
    tableEndY,
    [{ label: 'Total Quotation', value: formatCurrency(total) }],
    info.color
  )

  const validity = parseInt(validityDays, 10) || 15
  doc.setFontSize(9)
  doc.setFont('helvetica', 'normal')
  doc.setTextColor(80, 80, 80)
  doc.text(`This quotation is valid for ${validity} days from the date of issue.`, 14, totalsEndY)

  drawFooter(doc, totalsEndY + 10, notes)

  const fileName = `Quotation-${docNumber}.pdf`
  doc.save(fileName)
  return { docNumber, fileName }
}

/**
 * Generate an Invoice/Bill PDF and trigger a download.
 */
export async function generateInvoicePDF({ company, clientName, clientCompany, contact, projectName, items, gstPercent, dueDate, notes }) {
  const info = getCompanyInfo(company)
  const doc = new jsPDF()
  const docNumber = generateDocNumber('INV')
  const dateStr = formatDate()

  let y = await drawLetterhead(doc, company, 'INVOICE', docNumber, dateStr)
  y = drawBillTo(doc, y, { clientName, clientCompany, contact })

  doc.setFontSize(9)
  doc.setFont('helvetica', 'bold')
  doc.setTextColor(120, 120, 120)
  doc.text('PROJECT', 120, y - 26)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(11)
  doc.setTextColor(30, 30, 30)
  doc.text(projectName || '-', 120, y - 19)

  doc.setFontSize(9)
  doc.setFont('helvetica', 'bold')
  doc.setTextColor(120, 120, 120)
  doc.text('DUE DATE', 120, y - 11)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(11)
  doc.setTextColor(30, 30, 30)
  doc.text(dueDate ? formatDate(dueDate) : '-', 120, y - 4)

  const tableEndY = buildItemsTable(doc, y, items, info.color)
  const subtotal = sumItems(items)
  const gst = parseFloat(gstPercent) || 0
  const gstAmount = subtotal * (gst / 100)
  const grandTotal = subtotal + gstAmount

  const totalsRows = [
    { label: 'Subtotal', value: formatCurrency(subtotal) },
  ]
  if (gst > 0) {
    totalsRows.push({ label: `GST (${gst}%)`, value: formatCurrency(gstAmount) })
  }
  totalsRows.push({ label: 'Total Due', value: formatCurrency(grandTotal) })

  const totalsEndY = drawTotals(doc, tableEndY, totalsRows, info.color)

  drawFooter(doc, totalsEndY + 10, notes)

  const fileName = `Invoice-${docNumber}.pdf`
  doc.save(fileName)
  return { docNumber, fileName }
}

/**
 * Build a pre-filled, editable agreement template string.
 */
export function buildAgreementTemplate({ company, clientName, clientCompany, projectName, scope, amount, timeline, startDate, paymentTerms }) {
  const info = getCompanyInfo(company)
  const dateStr = formatDate(startDate)

  return `SERVICE AGREEMENT

This Service Agreement ("Agreement") is entered into as of ${dateStr}, between:

${info.name}, ("Service Provider")
${info.address}
${info.email} | ${info.phone}

AND

${clientName || '[Client Name]'}${clientCompany ? `, representing ${clientCompany}` : ''} ("Client")

1. SCOPE OF WORK
The Service Provider agrees to deliver the following project for the Client:
Project: ${projectName || '[Project Name]'}
Scope: ${scope || '[Describe the scope of work here]'}

2. PROJECT TIMELINE
The estimated timeline for completion of the above scope of work is: ${timeline || '[Timeline]'}.

3. FEES AND PAYMENT TERMS
Total project fee: ${amount ? formatCurrency(amount) : '[Amount]'}
Payment Terms: ${paymentTerms || '[e.g. 50% advance, 50% on delivery]'}

4. CONFIDENTIALITY
Both parties agree to keep confidential any proprietary information shared during the course of this engagement.

5. TERMINATION
Either party may terminate this Agreement with written notice, subject to settlement of fees for work completed to date.

6. GOVERNING LAW
This Agreement shall be governed by the laws applicable in the jurisdiction where the Service Provider is registered.

SIGNATURES

_______________________                _______________________
${info.name}                            ${clientName || 'Client'}
Date: ______________                    Date: ______________
`
}

/**
 * Generate an Agreement PDF from the (possibly edited) template text and trigger a download.
 */
export async function generateAgreementPDF({ company, agreementText }) {
  const info = getCompanyInfo(company)
  const doc = new jsPDF()
  const docNumber = generateDocNumber('AGR')
  const dateStr = formatDate()
  const pageWidth = doc.internal.pageSize.getWidth()
  const pageHeight = doc.internal.pageSize.getHeight()
  const marginBottom = 20

  let y = await drawLetterhead(doc, company, 'AGREEMENT', docNumber, dateStr)
  y += 4

  doc.setFontSize(10.5)
  doc.setFont('helvetica', 'normal')
  doc.setTextColor(30, 30, 30)

  const lines = doc.splitTextToSize(agreementText || '', pageWidth - 28)
  const lineHeight = 5.2

  lines.forEach((line) => {
    if (y > pageHeight - marginBottom) {
      doc.addPage()
      y = 20
    }
    doc.text(line, 14, y)
    y += lineHeight
  })

  const fileName = `Agreement-${docNumber}.pdf`
  doc.save(fileName)
  return { docNumber, fileName }
}
