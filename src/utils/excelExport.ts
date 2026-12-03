import ExcelJS from 'exceljs'
import { WeightCheckRecord } from '../types'

interface PieSlice {
  label: string
  count: number
  percent: number
  color: string
  argb: string
  note: string
}

function renderPieChartDataUrl(slices: PieSlice[], total: number): string {
  const width = 520
  const height = 360
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) return ''

  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, width, height)

  ctx.fillStyle = '#0c2749'
  ctx.font = 'bold 16px Segoe UI, Arial, sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText(`Weight Distribution (${total} Records)`, width / 2, 28)

  const cx = 165
  const cy = 195
  const radius = 115

  const nonZero = slices.filter((s) => s.count > 0)
  let startAngle = -Math.PI / 2

  if (nonZero.length === 0) {
    ctx.beginPath()
    ctx.arc(cx, cy, radius, 0, Math.PI * 2)
    ctx.fillStyle = '#e2e8f0'
    ctx.fill()
  } else {
    for (const slice of nonZero) {
      const sliceAngle = (slice.count / total) * Math.PI * 2
      const endAngle = startAngle + sliceAngle

      ctx.beginPath()
      ctx.moveTo(cx, cy)
      ctx.arc(cx, cy, radius, startAngle, endAngle)
      ctx.closePath()
      ctx.fillStyle = slice.color
      ctx.fill()
      ctx.lineWidth = 2
      ctx.strokeStyle = '#ffffff'
      ctx.stroke()

      if (slice.percent >= 6) {
        const midAngle = startAngle + sliceAngle / 2
        const labelR = radius * 0.62
        const lx = cx + Math.cos(midAngle) * labelR
        const ly = cy + Math.sin(midAngle) * labelR
        ctx.fillStyle = '#ffffff'
        ctx.font = 'bold 13px Segoe UI, Arial, sans-serif'
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillText(`${slice.percent.toFixed(1)}%`, lx, ly)
      }

      startAngle = endAngle
    }
  }

  let ly = 95
  const lx = 310
  ctx.textAlign = 'left'
  ctx.textBaseline = 'middle'
  for (const slice of slices) {
    ctx.fillStyle = slice.color
    ctx.fillRect(lx, ly - 8, 16, 16)
    ctx.strokeStyle = '#cbd5e1'
    ctx.lineWidth = 1
    ctx.strokeRect(lx, ly - 8, 16, 16)

    ctx.fillStyle = '#0c2749'
    ctx.font = 'bold 12px Segoe UI, Arial, sans-serif'
    ctx.fillText(slice.label, lx + 24, ly - 2)

    ctx.fillStyle = '#475569'
    ctx.font = '11px Segoe UI, Arial, sans-serif'
    ctx.fillText(
      `${slice.count} (${slice.percent.toFixed(1)}%)`,
      lx + 24,
      ly + 14
    )
    ly += 48
  }

  return canvas.toDataURL('image/png')
}

const THIN_BORDER: Partial<ExcelJS.Borders> = {
  top: { style: 'thin', color: { argb: 'FFCBD5E1' } },
  left: { style: 'thin', color: { argb: 'FFCBD5E1' } },
  bottom: { style: 'thin', color: { argb: 'FFCBD5E1' } },
  right: { style: 'thin', color: { argb: 'FFCBD5E1' } },
}

const HEADER_BORDER: Partial<ExcelJS.Borders> = {
  top: { style: 'thin', color: { argb: 'FF94A3B8' } },
  left: { style: 'thin', color: { argb: 'FF94A3B8' } },
  bottom: { style: 'thin', color: { argb: 'FF94A3B8' } },
  right: { style: 'thin', color: { argb: 'FF94A3B8' } },
}

function styleHeaderCell(cell: ExcelJS.Cell) {
  cell.font = { bold: true, color: { argb: 'FF0C2749' }, size: 11 }
  cell.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FFDCEBFB' },
  }
  cell.alignment = {
    horizontal: 'center',
    vertical: 'middle',
    wrapText: true,
  }
  cell.border = HEADER_BORDER
}

export async function exportHistoryToExcel(history: WeightCheckRecord[]) {
  if (history.length === 0) return

  const workbook = new ExcelJS.Workbook()
  workbook.creator = 'Doctor Weight Calculator'
  workbook.created = new Date()

  // =========================================================
  // Sheet 1: Doctor Weight Chart
  // =========================================================
  const sheet1 = workbook.addWorksheet('Doctor Weight Chart', {
    views: [{ showGridLines: true }],
  })

  const sheet1Headers = [
    'S No',
    'Rank',
    'Name',
    'DOB',
    'Age',
    'Height',
    'Auth Body\nWeight\n(Max)',
    'Possible\nWT\n(+10%)',
    'Actual WT',
    'Over Wt\n(Beyond\n+10%)',
    '% Over Wt\n(Wrt IBW)',
  ]

  const headerRow1 = sheet1.addRow(sheet1Headers)
  headerRow1.height = 48
  headerRow1.eachCell((cell) => styleHeaderCell(cell))

  const colWidths1 = [8, 10, 22, 13, 8, 10, 14, 13, 12, 15, 14]
  colWidths1.forEach((w, i) => {
    sheet1.getColumn(i + 1).width = w
  })

  history.forEach((r, idx) => {
    const overBeyondPlus10 =
      r.weightKg > r.plus10Kg
        ? Number((r.weightKg - r.plus10Kg).toFixed(2))
        : 0
    const pctOverIbw =
      r.weightKg > r.idealKg && r.idealKg > 0
        ? `${(((r.weightKg - r.idealKg) / r.idealKg) * 100).toFixed(1)}%`
        : '0%'

    const row = sheet1.addRow([
      idx + 1,
      r.rank || '',
      r.personName ?? (r.rank ? '' : r.profileName || ''),
      r.dob || '',
      r.age,
      r.heightCm,
      r.idealKg,
      r.plus10Kg,
      r.weightKg,
      overBeyondPlus10,
      pctOverIbw,
    ])
    row.eachCell((cell) => {
      cell.alignment = { horizontal: 'center', vertical: 'middle' }
      cell.border = THIN_BORDER
    })
  })

  const totalIdealCount = history.filter(
    (r) => r.status === 'Ideal Range'
  ).length
  const totalOverCount = history.filter(
    (r) => r.status === 'Overweight'
  ).length

  const idealSummaryRow = sheet1.addRow([
    '',
    '',
    '',
    '',
    '',
    '',
    '',
    '',
    '',
    `Total ideal weight = ${totalIdealCount}`,
    '',
  ])
  idealSummaryRow.getCell(10).font = {
    bold: true,
    color: { argb: 'FF0C2749' },
  }

  const overSummaryRow = sheet1.addRow([
    '',
    '',
    '',
    '',
    '',
    '',
    '',
    '',
    '',
    `Total over weight = ${totalOverCount}`,
    '',
  ])
  overSummaryRow.getCell(10).font = {
    bold: true,
    color: { argb: 'FFDC2626' },
  }

  // =========================================================
  // Sheet 2: Summary & Pie Chart
  // =========================================================
  const sheet2 = workbook.addWorksheet('Summary & Pie Chart', {
    views: [{ showGridLines: true }],
  })

  const total = history.length
  const overweightCount = history.filter((r) => r.weightKg > r.plus10Kg).length
  const nearOverweightCount = history.filter(
    (r) => r.weightKg <= r.plus10Kg && r.plus10Kg - r.weightKg <= 1
  ).length
  const idealCount = history.filter(
    (r) => r.weightKg >= r.idealKg && r.plus10Kg - r.weightKg > 1
  ).length
  const underweightCount = history.filter((r) => r.weightKg < r.idealKg).length

  const pct = (c: number) => (total > 0 ? (c / total) * 100 : 0)

  const slices: PieSlice[] = [
    {
      label: 'Overweight',
      count: overweightCount,
      percent: pct(overweightCount),
      color: '#dc2626',
      argb: 'FFDC2626',
      note: 'Above +10% limit',
    },
    {
      label: 'Near Overweight',
      count: nearOverweightCount,
      percent: pct(nearOverweightCount),
      color: '#f97316',
      argb: 'FFF97316',
      note: 'Within 1 kg of +10% limit',
    },
    {
      label: 'Ideal Weight',
      count: idealCount,
      percent: pct(idealCount),
      color: '#16a34a',
      argb: 'FF16A34A',
      note: 'Healthy range (>1 kg below +10%)',
    },
  ]

  if (underweightCount > 0) {
    slices.push({
      label: 'Underweight',
      count: underweightCount,
      percent: pct(underweightCount),
      color: '#0284c7',
      argb: 'FF0284C7',
      note: 'Below Ideal Weight',
    })
  }

  const detailHeader = sheet2.addRow([
    'S No',
    'Rank',
    'Name',
    'Age',
    'Height',
    'Ideal WT',
    '+10% WT',
    'Actual WT',
  ])
  detailHeader.height = 28
  detailHeader.eachCell((cell) => styleHeaderCell(cell))

  history.forEach((r, idx) => {
    let argb = 'FF16A34A'
    if (r.weightKg > r.plus10Kg) {
      argb = 'FFDC2626'
    } else if (r.plus10Kg - r.weightKg <= 1) {
      argb = 'FFF97316'
    } else if (r.weightKg < r.idealKg) {
      argb = 'FF0284C7'
    }

    const dRow = sheet2.addRow([
      idx + 1,
      r.rank || '',
      r.personName ?? (r.rank ? '' : r.profileName || ''),
      r.age,
      r.heightCm,
      r.idealKg,
      r.plus10Kg,
      r.weightKg,
    ])
    dRow.eachCell((cell, colNumber) => {
      cell.border = THIN_BORDER
      cell.alignment = {
        horizontal: colNumber === 3 ? 'left' : 'center',
        vertical: 'middle',
      }
    })
    dRow.getCell(8).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb },
    }
    dRow.getCell(8).font = { bold: true, color: { argb: 'FFFFFFFF' } }
  })

  const colWidths2 = [8, 10, 22, 8, 10, 11, 11, 13]
  colWidths2.forEach((w, i) => {
    sheet2.getColumn(i + 1).width = w
  })

  // Embed Pie Chart PNG to the right of the details table
  const pieDataUrl = renderPieChartDataUrl(slices, total)
  if (pieDataUrl) {
    const imageId = workbook.addImage({
      base64: pieDataUrl,
      extension: 'png',
    })
    sheet2.addImage(imageId, {
      tl: { col: 9, row: 0 },
      ext: { width: 520, height: 360 },
    })
  }

  const buffer = await workbook.xlsx.writeBuffer()
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = 'doctor-weight-history.xlsx'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
