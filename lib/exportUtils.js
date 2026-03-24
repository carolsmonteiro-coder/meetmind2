export async function exportPDF(meeting) {
  const { jsPDF } = await import('jspdf')
  await import('jspdf-autotable')

  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
  const PW = 210, M = 20, CW = PW - M * 2
  let y = 20

  const navy = [12, 36, 97], gold = [245, 197, 24], gray = [100, 116, 139]
  const light = [248, 249, 251], dark = [15, 23, 42]

  // Header
  doc.setFillColor(...navy); doc.rect(0, 0, PW, 16, 'F')
  doc.setFillColor(...gold); doc.rect(0, 16, PW, 2, 'F')
  doc.setFont('helvetica', 'bold'); doc.setFontSize(11)
  doc.setTextColor(255, 255, 255); doc.text('Meet', M, 11)
  doc.setTextColor(...gold); doc.text('Mind', M + 12, 11)
  doc.setFont('helvetica', 'normal'); doc.setFontSize(8)
  doc.setTextColor(200, 210, 230); doc.text('Assistente Inteligente de Reuniões', M + 28, 11)

  y = 30
  doc.setFont('helvetica', 'bold'); doc.setFontSize(18)
  doc.setTextColor(...navy); doc.text('Ata de Reunião', M, y); y += 8
  doc.setDrawColor(...gold); doc.setLineWidth(0.8); doc.line(M, y, M + 60, y); y += 8

  // Meta box
  doc.setFillColor(...light); doc.roundedRect(M, y, CW, 28, 2, 2, 'F')
  doc.setDrawColor(226, 232, 240); doc.setLineWidth(0.3); doc.roundedRect(M, y, CW, 28, 2, 2, 'S')
  const my = y + 7
  doc.setFontSize(8); doc.setFont('helvetica', 'bold'); doc.setTextColor(...gray)
  doc.text('TÍTULO', M + 5, my); doc.text('DATA', M + 70, my); doc.text('BU', M + 130, my)
  doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.setTextColor(...dark)
  doc.text(doc.splitTextToSize(meeting.title || 'Sem título', 58)[0], M + 5, my + 6)
  doc.text(meeting.date || '—', M + 70, my + 6)
  doc.text((meeting.bu || '—').substring(0, 22), M + 130, my + 6)
  doc.setFont('helvetica', 'bold'); doc.setFontSize(8); doc.setTextColor(...gray)
  doc.text('PARTICIPANTES', M + 5, my + 14)
  doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.setTextColor(...dark)
  doc.text(doc.splitTextToSize(meeting.participants || '—', CW - 10)[0], M + 5, my + 20)
  y += 36

  const secTitle = (title) => {
    if (y > 260) { doc.addPage(); y = 20 }
    doc.setFillColor(...navy); doc.rect(M, y, 3, 6, 'F')
    doc.setFont('helvetica', 'bold'); doc.setFontSize(9); doc.setTextColor(...navy)
    doc.text(title, M + 7, y + 5)
    doc.setDrawColor(226, 232, 240); doc.setLineWidth(0.3); doc.line(M, y + 8, M + CW, y + 8)
    y += 13
  }

  const bodyLine = (text) => {
    if (!text) return
    const lines = doc.splitTextToSize(text, CW - 2)
    lines.forEach((l) => {
      if (y > 270) { doc.addPage(); y = 20 }
      doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.setTextColor(...dark)
      doc.text(l, M, y); y += 5.5
    })
  }

  const bulletLine = (text) => {
    if (y > 268) { doc.addPage(); y = 20 }
    doc.setFillColor(...navy); doc.circle(M + 3, y - 1.2, 1, 'F')
    const lines = doc.splitTextToSize(text, CW - 10)
    doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.setTextColor(...dark)
    lines.forEach((l, i) => { doc.text(l, M + 8, y + i * 5.5) })
    y += lines.length * 5.5
  }

  // Ata text
  const lines = (meeting.ataText || '').split('\n').filter(l => l.trim())
  if (lines.length > 0) {
    lines.forEach((line) => {
      const isSec = line.match(/^[A-ZÁÉÍÓÚÂÊÔÀÃÕÜ\s]{4,}:?\s*$/) || line.startsWith('#')
      if (isSec) secTitle(line.replace(/^#+\s*/, '').replace(/:$/, '').toUpperCase())
      else if (line.match(/^[-•]\s/)) bulletLine(line.replace(/^[-•]\s*/, ''))
      else { bodyLine(line); y += 1 }
    })
  }

  // Insights
  if (meeting.insights?.length > 0) {
    y += 4; secTitle('INSIGHTS CAPTURADOS')
    const iColors = { action: [245, 197, 24], decision: [37, 99, 235], insight: [234, 88, 12], risk: [220, 38, 38] }
    const iLabels = { action: 'AÇÃO', decision: 'DECISÃO', insight: 'INSIGHT', risk: 'RISCO' }
    meeting.insights.forEach((ins) => {
      if (y > 265) { doc.addPage(); y = 20 }
      const col = iColors[ins.type] || navy
      doc.setFillColor(...col); doc.roundedRect(M, y - 3, 20, 6, 1, 1, 'F')
      doc.setFont('helvetica', 'bold'); doc.setFontSize(6); doc.setTextColor(255, 255, 255)
      doc.text(iLabels[ins.type] || ins.type.toUpperCase(), M + 1.5, y + 1)
      doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.setTextColor(...dark)
      const il = doc.splitTextToSize(ins.text, CW - 26)
      doc.text(il[0], M + 24, y + 1); y += 7
      if (il.length > 1) { il.slice(1).forEach(l => { doc.text(l, M + 24, y); y += 5.5 }) }
    })
  }

  // Notes
  if (meeting.notes?.length > 0) {
    y += 4; secTitle('ANOTAÇÕES')
    meeting.notes.forEach((n) => bulletLine(`[${n.type.toUpperCase()}] ${n.text}`))
  }

  // Footer
  const total = doc.internal.getNumberOfPages()
  for (let i = 1; i <= total; i++) {
    doc.setPage(i)
    doc.setFillColor(248, 249, 251); doc.rect(0, 285, PW, 12, 'F')
    doc.setDrawColor(226, 232, 240); doc.setLineWidth(0.3); doc.line(0, 285, PW, 285)
    doc.setFont('helvetica', 'normal'); doc.setFontSize(7.5); doc.setTextColor(...gray)
    doc.text('MeetMind — Assistente Inteligente de Reuniões', M, 291)
    doc.text(`Página ${i} de ${total}`, PW - M, 291, { align: 'right' })
    doc.text(`Gerado em ${new Date().toLocaleString('pt-BR')}`, PW / 2, 291, { align: 'center' })
  }

  const fn = `ata_${(meeting.title || 'reuniao').replace(/\s+/g, '_').toLowerCase()}_${new Date().toISOString().slice(0, 10)}.pdf`
  doc.save(fn)
}

export async function exportDOCX(meeting) {
  const {
    Document, Paragraph, TextRun, AlignmentType, Packer,
    Table, TableRow, TableCell, WidthType, BorderStyle,
  } = await import('docx')
  const { saveAs } = await import('file-saver')

  const iLabels = { action: 'AÇÃO', decision: 'DECISÃO', insight: 'INSIGHT', risk: 'RISCO' }
  const children = []

  children.push(new Paragraph({
    children: [new TextRun({ text: 'ATA DE REUNIÃO', bold: true, size: 36, color: '0C2461' })],
    spacing: { after: 200 },
  }))

  const noBorder = { style: BorderStyle.SINGLE, size: 1, color: 'E2E8F0' }
  children.push(new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: { top: noBorder, bottom: noBorder, left: noBorder, right: noBorder, insideH: noBorder, insideV: noBorder },
    rows: [
      ['Título', meeting.title || '—'],
      ['Data', meeting.date || '—'],
      ['BU', meeting.bu || '—'],
      ['Participantes', meeting.participants || '—'],
    ].map(([label, value]) => new TableRow({
      children: [
        new TableCell({ width: { size: 20, type: WidthType.PERCENTAGE }, children: [new Paragraph({ children: [new TextRun({ text: label, bold: true, size: 18, color: '64748B' })] })] }),
        new TableCell({ width: { size: 80, type: WidthType.PERCENTAGE }, children: [new Paragraph({ children: [new TextRun({ text: value, size: 20 })] })] }),
      ],
    })),
  }))

  children.push(new Paragraph({ spacing: { after: 200 } }))

  const secBorder = { bottom: { style: BorderStyle.SINGLE, size: 4, color: 'E2E8F0' } }
  const addSection = (title) => children.push(new Paragraph({
    children: [new TextRun({ text: title.toUpperCase(), bold: true, size: 22, color: '0C2461' })],
    spacing: { before: 300, after: 100 },
    border: secBorder,
  }))

  const ataLines = (meeting.ataText || '').split('\n').filter(l => l.trim())
  if (ataLines.length > 0) {
    ataLines.forEach((line) => {
      const isSec = line.match(/^[A-ZÁÉÍÓÚÂÊÔÀÃÕÜ\s]{4,}:?\s*$/) || line.startsWith('#')
      if (isSec) addSection(line.replace(/^#+\s*/, '').replace(/:$/, ''))
      else children.push(new Paragraph({ children: [new TextRun({ text: line, size: 20 })], spacing: { after: 60 }, indent: { left: 200 } }))
    })
  }

  if (meeting.insights?.length > 0) {
    addSection('INSIGHTS CAPTURADOS')
    meeting.insights.forEach((ins) => {
      children.push(new Paragraph({
        children: [
          new TextRun({ text: `[${iLabels[ins.type] || ins.type}]  `, bold: true, size: 18, color: '0C2461' }),
          new TextRun({ text: ins.text, size: 20 }),
        ],
        spacing: { after: 80 }, indent: { left: 200 },
      }))
    })
  }

  if (meeting.notes?.length > 0) {
    addSection('ANOTAÇÕES')
    meeting.notes.forEach((n) => {
      children.push(new Paragraph({
        bullet: { level: 0 },
        children: [
          new TextRun({ text: `[${n.type.toUpperCase()}]  `, bold: true, size: 18 }),
          new TextRun({ text: n.text, size: 20 }),
        ],
        spacing: { after: 60 },
      }))
    })
  }

  children.push(new Paragraph({ spacing: { before: 400 } }))
  children.push(new Paragraph({
    alignment: AlignmentType.CENTER,
    children: [new TextRun({ text: `Documento gerado pelo MeetMind em ${new Date().toLocaleString('pt-BR')}`, size: 16, color: '94A3B8', italics: true })],
  }))

  const docx = new Document({ sections: [{ children }], creator: 'MeetMind', title: `Ata - ${meeting.title || 'Reunião'}` })
  const blob = await Packer.toBlob(docx)
  const fn = `ata_${(meeting.title || 'reuniao').replace(/\s+/g, '_').toLowerCase()}_${new Date().toISOString().slice(0, 10)}.docx`
  saveAs(blob, fn)
}
