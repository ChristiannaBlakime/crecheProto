import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import type { Creche, CrecheScore, Evaluation } from '@/types'
import { MODULES } from '@/data/referentiel'
import { NOTE_LABELS, NOTE_COLORS } from '@/types'
import { getScoreLabel, getScoreColor } from '@/lib/scoring'
import { format } from 'date-fns'
import { fr } from 'date-fns/locale'

function hexToRgb(hex: string): [number, number, number] {
  const r = parseInt(hex.slice(1, 3), 16)
  const g = parseInt(hex.slice(3, 5), 16)
  const b = parseInt(hex.slice(5, 7), 16)
  return [r, g, b]
}

export function exportEvaluationPDF(
  creche: Creche,
  evaluation: Evaluation,
  crecheScore: CrecheScore,
): void {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
  const pageW = doc.internal.pageSize.getWidth()
  const dateStr = format(new Date(evaluation.date), 'd MMMM yyyy', { locale: fr })

  // ── En-tête ──
  doc.setFillColor(26, 20, 16)
  doc.rect(0, 0, pageW, 40, 'F')
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(18)
  doc.setTextColor(245, 242, 238)
  doc.text("Crèche'n'do — Rapport qualité", 15, 18)
  doc.setFontSize(11)
  doc.setFont('helvetica', 'normal')
  doc.setTextColor(154, 138, 122)
  doc.text(`${creche.nom} · ${dateStr}`, 15, 28)
  doc.text(`Statut : ${evaluation.statut}`, 15, 35)

  // ── Score global ──
  const [gr, gg, gb] = hexToRgb(getScoreColor(crecheScore.globalScore))
  doc.setFillColor(gr, gg, gb)
  doc.roundedRect(pageW - 55, 8, 42, 26, 3, 3, 'F')
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(22)
  doc.setTextColor(255, 255, 255)
  doc.text(`${crecheScore.globalScore}/100`, pageW - 35, 22, { align: 'center' })
  doc.setFontSize(8)
  doc.text(getScoreLabel(crecheScore.globalScore), pageW - 35, 29, { align: 'center' })

  let y = 50

  // ── Résumé modules ──
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(13)
  doc.setTextColor(26, 20, 16)
  doc.text('Scores par domaine', 15, y)
  y += 6

  const moduleRows = MODULES.map(mod => {
    const ms = crecheScore.moduleScores[mod.id]
    return [
      `${mod.icon}  ${mod.label}`,
      `${ms?.score ?? 0}/100`,
      getScoreLabel(ms?.score ?? 0),
      `${ms?.completion ?? 0}%`,
    ]
  })

  autoTable(doc, {
    startY: y,
    head: [['Domaine', 'Score', 'Niveau', 'Complété']],
    body: moduleRows,
    theme: 'grid',
    headStyles: { fillColor: [26, 20, 16], textColor: [245, 242, 238], fontSize: 10 },
    bodyStyles: { fontSize: 9 },
    columnStyles: {
      0: { cellWidth: 80 },
      1: { halign: 'center', cellWidth: 22 },
      2: { cellWidth: 40 },
      3: { halign: 'center', cellWidth: 22 },
    },
    didParseCell: (data) => {
      if (data.section === 'body' && data.column.index === 2) {
        const score = crecheScore.moduleScores[MODULES[data.row.index]?.id]?.score ?? 0
        const [r, g, b] = hexToRgb(getScoreColor(score))
        data.cell.styles.textColor = [r, g, b]
        data.cell.styles.fontStyle = 'bold'
      }
    },
  })

  y = (doc as jsPDF & { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 12

  // ── Détail par module ──
  for (const mod of MODULES) {
    if (y > 260) { doc.addPage(); y = 20 }

    doc.setFont('helvetica', 'bold')
    doc.setFontSize(12)
    doc.setTextColor(26, 20, 16)
    doc.text(`${mod.icon}  ${mod.label}`, 15, y)
    y += 5

    const rows = mod.indicateurs.map(ind => {
      const note = evaluation.notes[ind.id]
      const commentaire = evaluation.commentaires[ind.id] ?? ''
      return [
        ind.label,
        ind.reference,
        note !== undefined ? `${note} – ${NOTE_LABELS[note]}` : 'Non évalué',
        commentaire,
      ]
    })

    autoTable(doc, {
      startY: y,
      head: [['Indicateur', 'Référence', 'Note', 'Commentaire']],
      body: rows,
      theme: 'striped',
      headStyles: { fillColor: hexToRgb(mod.color), fontSize: 9 },
      bodyStyles: { fontSize: 8 },
      columnStyles: {
        0: { cellWidth: 75 },
        1: { cellWidth: 38 },
        2: { cellWidth: 35 },
        3: { cellWidth: 35 },
      },
      didParseCell: (data) => {
        if (data.section === 'body' && data.column.index === 2) {
          const note = evaluation.notes[mod.indicateurs[data.row.index]?.id]
          if (note !== undefined) {
            const [r, g, b] = hexToRgb(NOTE_COLORS[note])
            data.cell.styles.textColor = [r, g, b]
            data.cell.styles.fontStyle = 'bold'
          }
        }
      },
    })

    y = (doc as jsPDF & { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 10
  }

  // ── Pied de page ──
  const pageCount = doc.getNumberOfPages()
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i)
    doc.setFontSize(8)
    doc.setTextColor(154, 138, 122)
    doc.text(
      `Crèche'n'do — Document confidentiel — Généré le ${format(new Date(), 'd/MM/yyyy à HH:mm')} — Page ${i}/${pageCount}`,
      pageW / 2,
      290,
      { align: 'center' },
    )
  }

  doc.save(`rapport_qualite_${creche.nom.replace(/\s+/g, '_')}_${evaluation.date}.pdf`)
}
