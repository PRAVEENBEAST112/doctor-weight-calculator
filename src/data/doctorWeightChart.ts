import {
  AgeGroupId,
  DoctorChartRow,
  WeightCalculationResult,
  WeightStatusType,
} from '../types'

export const AGE_GROUPS: {
  id: AgeGroupId
  label: string
  shortLabel: string
  minAge: number
  maxAge: number
}[] = [
  { id: '15-17', label: '15-17', shortLabel: '15–17 Y', minAge: 15, maxAge: 17 },
  { id: '18-22', label: '18-22', shortLabel: '18–22 Y', minAge: 18, maxAge: 22 },
  { id: '23-27', label: '23-27', shortLabel: '23–27 Y', minAge: 23, maxAge: 27 },
  { id: '28-32', label: '28-32', shortLabel: '28–32 Y', minAge: 28, maxAge: 32 },
  { id: '33-37', label: '33-37', shortLabel: '33–37 Y', minAge: 33, maxAge: 37 },
  { id: '38-42', label: '38-42', shortLabel: '38–42 Y', minAge: 38, maxAge: 42 },
  { id: '43-47', label: '43-47', shortLabel: '43–47 Y', minAge: 43, maxAge: 47 },
  { id: '48+', label: '48 & above', shortLabel: '48+ Y', minAge: 48, maxAge: 120 },
]

// Transcribed directly from the Doctor's physical WEIGHT CHART (156 cm to 190 cm)
export const DOCTOR_WEIGHT_CHART: DoctorChartRow[] = [
  {
    heightCm: 156,
    bandColor: '#d9e3ec',
    values: {
      '15-17': { ideal: 48, plus10: 52.8 },
      '18-22': { ideal: 49, plus10: 53.9 },
      '23-27': { ideal: 51, plus10: 56.1 },
      '28-32': { ideal: 52.5, plus10: 57.75 },
      '33-37': { ideal: 53.5, plus10: 58.85 },
      '38-42': { ideal: 54, plus10: 59.4 },
      '43-47': { ideal: 54.5, plus10: 59.95 },
      '48+': { ideal: 55, plus10: 60.5 },
    },
  },
  {
    heightCm: 158,
    bandColor: '#9ac6e8',
    values: {
      '15-17': { ideal: 49, plus10: 53.9 },
      '18-22': { ideal: 50, plus10: 55 },
      '23-27': { ideal: 52.5, plus10: 57.2 },
      '28-32': { ideal: 54, plus10: 59.4 },
      '33-37': { ideal: 55, plus10: 60.5 },
      '38-42': { ideal: 55.5, plus10: 61.5 },
      '43-47': { ideal: 56, plus10: 61.6 },
      '48+': { ideal: 56.5, plus10: 62.15 },
    },
  },
  {
    heightCm: 160,
    bandColor: '#df946d',
    values: {
      '15-17': { ideal: 50, plus10: 55 },
      '18-22': { ideal: 51, plus10: 56.1 },
      '23-27': { ideal: 53, plus10: 58.3 },
      '28-32': { ideal: 55, plus10: 60.5 },
      '33-37': { ideal: 56, plus10: 61.6 },
      '38-42': { ideal: 56.5, plus10: 62.15 },
      '43-47': { ideal: 57, plus10: 62.7 },
      '48+': { ideal: 57.5, plus10: 63.25 },
    },
  },
  {
    heightCm: 162,
    bandColor: '#dce6c7',
    values: {
      '15-17': { ideal: 51, plus10: 56.1 },
      '18-22': { ideal: 52.5, plus10: 57.75 },
      '23-27': { ideal: 54.5, plus10: 59.95 },
      '28-32': { ideal: 56, plus10: 61.6 },
      '33-37': { ideal: 57.5, plus10: 63.25 },
      '38-42': { ideal: 58, plus10: 63.8 },
      '43-47': { ideal: 58.5, plus10: 64.35 },
      '48+': { ideal: 59, plus10: 64.9 },
    },
  },
  {
    heightCm: 164,
    bandColor: '#edd0bf',
    values: {
      '15-17': { ideal: 52.5, plus10: 57.75 },
      '18-22': { ideal: 53.5, plus10: 58.85 },
      '23-27': { ideal: 55.5, plus10: 61.05 },
      '28-32': { ideal: 57.5, plus10: 63.25 },
      '33-37': { ideal: 59, plus10: 64.9 },
      '38-42': { ideal: 59.5, plus10: 65.45 },
      '43-47': { ideal: 60, plus10: 66 },
      '48+': { ideal: 60.5, plus10: 66.55 },
    },
  },
  {
    heightCm: 166,
    bandColor: '#d2cee3',
    values: {
      '15-17': { ideal: 53.5, plus10: 58.85 },
      '18-22': { ideal: 55, plus10: 60.5 },
      '23-27': { ideal: 57, plus10: 62.7 },
      '28-32': { ideal: 59, plus10: 64.9 },
      '33-37': { ideal: 60.5, plus10: 66.55 },
      '38-42': { ideal: 61, plus10: 67.1 },
      '43-47': { ideal: 61.5, plus10: 67.65 },
      '48+': { ideal: 62, plus10: 68.2 },
    },
  },
  {
    heightCm: 168,
    bandColor: '#edd7c4',
    values: {
      '15-17': { ideal: 55, plus10: 60.5 },
      '18-22': { ideal: 56.5, plus10: 62.15 },
      '23-27': { ideal: 58.5, plus10: 64.35 },
      '28-32': { ideal: 60.5, plus10: 66.55 },
      '33-37': { ideal: 62, plus10: 68.2 },
      '38-42': { ideal: 63, plus10: 69.3 },
      '43-47': { ideal: 63.5, plus10: 69.85 },
      '48+': { ideal: 64, plus10: 70.4 },
    },
  },
  {
    heightCm: 170,
    bandColor: '#efd66b',
    values: {
      '15-17': { ideal: 56.5, plus10: 62.15 },
      '18-22': { ideal: 58, plus10: 63.8 },
      '23-27': { ideal: 60, plus10: 66 },
      '28-32': { ideal: 62, plus10: 68.2 },
      '33-37': { ideal: 64, plus10: 70.4 },
      '38-42': { ideal: 64.5, plus10: 70.95 },
      '43-47': { ideal: 65, plus10: 71.5 },
      '48+': { ideal: 65.5, plus10: 72.05 },
    },
  },
  {
    heightCm: 172,
    bandColor: '#f5f6f7',
    values: {
      '15-17': { ideal: 58, plus10: 63.8 },
      '18-22': { ideal: 60, plus10: 66 },
      '23-27': { ideal: 61.5, plus10: 67.65 },
      '28-32': { ideal: 63.5, plus10: 69.85 },
      '33-37': { ideal: 65.5, plus10: 72.05 },
      '38-42': { ideal: 66, plus10: 72.6 },
      '43-47': { ideal: 66.5, plus10: 73.15 },
      '48+': { ideal: 67.5, plus10: 74.25 },
    },
  },
  {
    heightCm: 174,
    bandColor: '#bcd18c',
    values: {
      '15-17': { ideal: 59.5, plus10: 65.45 },
      '18-22': { ideal: 61, plus10: 67.1 },
      '23-27': { ideal: 63.15, plus10: 69.85 },
      '28-32': { ideal: 65.5, plus10: 72.05 },
      '33-37': { ideal: 67.5, plus10: 74.25 },
      '38-42': { ideal: 68, plus10: 74.8 },
      '43-47': { ideal: 68.5, plus10: 75.35 },
      '48+': { ideal: 69, plus10: 75.9 },
    },
  },
  {
    heightCm: 176,
    bandColor: '#c3e2ee',
    values: {
      '15-17': { ideal: 61, plus10: 67.1 },
      '18-22': { ideal: 62.5, plus10: 68.75 },
      '23-27': { ideal: 65, plus10: 71.5 },
      '28-32': { ideal: 67, plus10: 73.7 },
      '33-37': { ideal: 69, plus10: 75.9 },
      '38-42': { ideal: 69.5, plus10: 76.45 },
      '43-47': { ideal: 70, plus10: 77 },
      '48+': { ideal: 71, plus10: 78.1 },
    },
  },
  {
    heightCm: 178,
    bandColor: '#f0cdb8',
    values: {
      '15-17': { ideal: 62.5, plus10: 68.75 },
      '18-22': { ideal: 64, plus10: 70.4 },
      '23-27': { ideal: 66.5, plus10: 73.15 },
      '28-32': { ideal: 68.5, plus10: 75.35 },
      '33-37': { ideal: 70.5, plus10: 77.55 },
      '38-42': { ideal: 71.5, plus10: 78.65 },
      '43-47': { ideal: 72, plus10: 79.2 },
      '48+': { ideal: 72.5, plus10: 79.75 },
    },
  },
  {
    heightCm: 180,
    bandColor: '#d4cfe4',
    values: {
      '15-17': { ideal: 64, plus10: 70.4 },
      '18-22': { ideal: 65.5, plus10: 72.05 },
      '23-27': { ideal: 68, plus10: 74.8 },
      '28-32': { ideal: 70.5, plus10: 77.55 },
      '33-37': { ideal: 72.5, plus10: 79.75 },
      '38-42': { ideal: 73, plus10: 80.3 },
      '43-47': { ideal: 74, plus10: 81.4 },
      '48+': { ideal: 74.5, plus10: 81.95 },
    },
  },
  {
    heightCm: 182,
    bandColor: '#cbd89b',
    values: {
      '15-17': { ideal: 66, plus10: 72.6 },
      '18-22': { ideal: 67.5, plus10: 74.25 },
      '23-27': { ideal: 69.5, plus10: 76.45 },
      '28-32': { ideal: 72, plus10: 79.2 },
      '33-37': { ideal: 74, plus10: 81.4 },
      '38-42': { ideal: 75, plus10: 82.5 },
      '43-47': { ideal: 75.5, plus10: 83.05 },
      '48+': { ideal: 76.5, plus10: 84.15 },
    },
  },
  {
    heightCm: 184,
    bandColor: '#8ebee4',
    values: {
      '15-17': { ideal: 67, plus10: 73.7 },
      '18-22': { ideal: 70, plus10: 77 },
      '23-27': { ideal: 71.5, plus10: 78.65 },
      '28-32': { ideal: 74, plus10: 81.4 },
      '33-37': { ideal: 76, plus10: 83.6 },
      '38-42': { ideal: 76.5, plus10: 84.15 },
      '43-47': { ideal: 77.5, plus10: 85.25 },
      '48+': { ideal: 78, plus10: 85.8 },
    },
  },
  {
    heightCm: 186,
    bandColor: '#de9069',
    values: {
      '15-17': { ideal: 69, plus10: 75.9 },
      '18-22': { ideal: 70.5, plus10: 77.55 },
      '23-27': { ideal: 73, plus10: 80.3 },
      '28-32': { ideal: 75.5, plus10: 83.05 },
      '33-37': { ideal: 78, plus10: 85.8 },
      '38-42': { ideal: 78.5, plus10: 86.35 },
      '43-47': { ideal: 79, plus10: 86.9 },
      '48+': { ideal: 80, plus10: 88 },
    },
  },
  {
    heightCm: 188,
    bandColor: '#e4dcb7',
    values: {
      '15-17': { ideal: 70.5, plus10: 77.55 },
      '18-22': { ideal: 72, plus10: 79.2 },
      '23-27': { ideal: 75, plus10: 82.5 },
      '28-32': { ideal: 77.5, plus10: 85.25 },
      '33-37': { ideal: 79.5, plus10: 87.45 },
      '38-42': { ideal: 80, plus10: 86 },
      '43-47': { ideal: 81, plus10: 89.1 },
      '48+': { ideal: 82, plus10: 90.2 },
    },
  },
  {
    heightCm: 190,
    bandColor: '#d7cde3',
    values: {
      '15-17': { ideal: 72, plus10: 79.2 },
      '18-22': { ideal: 73.5, plus10: 80.85 },
      '23-27': { ideal: 76, plus10: 83.6 },
      '28-32': { ideal: 78.5, plus10: 86.35 },
      '33-37': { ideal: 80.55, plus10: 88.55 },
      '38-42': { ideal: 81, plus10: 89.1 },
      '43-47': { ideal: 82, plus10: 90.2 },
      '48+': { ideal: 83, plus10: 91.3 },
    },
  },
]

export function resolveAgeGroup(age: number): { id: AgeGroupId; label: string } {
  if (age <= 17) return { id: '15-17', label: '15-17 Years' }
  if (age <= 22) return { id: '18-22', label: '18-22 Years' }
  if (age <= 27) return { id: '23-27', label: '23-27 Years' }
  if (age <= 32) return { id: '28-32', label: '28-32 Years' }
  if (age <= 37) return { id: '33-37', label: '33-37 Years' }
  if (age <= 42) return { id: '38-42', label: '38-42 Years' }
  if (age <= 47) return { id: '43-47', label: '43-47 Years' }
  return { id: '48+', label: '48 & Above' }
}

export function getNearestChartHeight(heightCm: number): number {
  const minH = 156
  const maxH = 190
  const clamped = Math.max(minH, Math.min(maxH, heightCm))
  const roundedEven = Math.round((clamped - minH) / 2) * 2 + minH
  return Math.max(minH, Math.min(maxH, roundedEven))
}

export function calculateDoctorWeight(
  age: number,
  heightCm: number,
  currentWeightKg: number,
  oddHeightMode: 'interpolate' | 'nearest' = 'interpolate'
): WeightCalculationResult {
  const { id: ageGroup, label: ageGroupLabel } = resolveAgeGroup(age)
  const minH = DOCTOR_WEIGHT_CHART[0].heightCm
  const maxH = DOCTOR_WEIGHT_CHART[DOCTOR_WEIGHT_CHART.length - 1].heightCm
  const matchedHeightCm = getNearestChartHeight(heightCm)

  let idealWeightKg = 65
  let plus10WeightKg = 71.5
  let isInterpolated = false
  let isOutOfChartBounds = false

  const exactRow = DOCTOR_WEIGHT_CHART.find((r) => r.heightCm === heightCm)
  if (exactRow) {
    idealWeightKg = exactRow.values[ageGroup].ideal
    plus10WeightKg = exactRow.values[ageGroup].plus10
  } else if (heightCm < minH) {
    isOutOfChartBounds = true
    const r0 = DOCTOR_WEIGHT_CHART[0].values[ageGroup]
    const r1 = DOCTOR_WEIGHT_CHART[1].values[ageGroup]
    const slopeIdeal = (r1.ideal - r0.ideal) / 2
    const delta = minH - heightCm
    idealWeightKg = Math.max(32, Number((r0.ideal - slopeIdeal * delta).toFixed(2)))
    plus10WeightKg = Number((idealWeightKg * 1.1).toFixed(2))
  } else if (heightCm > maxH) {
    isOutOfChartBounds = true
    const lastIdx = DOCTOR_WEIGHT_CHART.length - 1
    const rPrev = DOCTOR_WEIGHT_CHART[lastIdx - 1].values[ageGroup]
    const rLast = DOCTOR_WEIGHT_CHART[lastIdx].values[ageGroup]
    const slopeIdeal = (rLast.ideal - rPrev.ideal) / 2
    const delta = heightCm - maxH
    idealWeightKg = Number((rLast.ideal + slopeIdeal * delta).toFixed(2))
    plus10WeightKg = Number((idealWeightKg * 1.1).toFixed(2))
  } else if (oddHeightMode === 'nearest') {
    const row = DOCTOR_WEIGHT_CHART.find((r) => r.heightCm === matchedHeightCm)!
    idealWeightKg = row.values[ageGroup].ideal
    plus10WeightKg = row.values[ageGroup].plus10
  } else {
    // Interpolate smoothly between adjacent even rows
    isInterpolated = true
    const lowerH = Math.floor((heightCm - minH) / 2) * 2 + minH
    const upperH = Math.min(maxH, lowerH + 2)
    const lowerRow = DOCTOR_WEIGHT_CHART.find((r) => r.heightCm === lowerH)!
    const upperRow = DOCTOR_WEIGHT_CHART.find((r) => r.heightCm === upperH)!
    const ratio = upperH === lowerH ? 0 : (heightCm - lowerH) / (upperH - lowerH)
    idealWeightKg = Number(
      (
        lowerRow.values[ageGroup].ideal +
        (upperRow.values[ageGroup].ideal - lowerRow.values[ageGroup].ideal) * ratio
      ).toFixed(2)
    )
    plus10WeightKg = Number(
      (
        lowerRow.values[ageGroup].plus10 +
        (upperRow.values[ageGroup].plus10 - lowerRow.values[ageGroup].plus10) * ratio
      ).toFixed(2)
    )
  }

  let status: WeightStatusType = 'Ideal Range'
  if (currentWeightKg < idealWeightKg) {
    status = 'Underweight'
  } else if (currentWeightKg > plus10WeightKg) {
    status = 'Overweight'
  }

  const diffFromIdealKg = Number((currentWeightKg - idealWeightKg).toFixed(2))
  const diffFromPlus10Kg = Number((currentWeightKg - plus10WeightKg).toFixed(2))

  const heightM = heightCm / 100
  const bmi = heightM > 0 ? Number((currentWeightKg / (heightM * heightM)).toFixed(1)) : 0
  let bmiCategory = 'Normal BMI'
  if (bmi < 18.5) bmiCategory = 'Underweight BMI'
  else if (bmi < 25) bmiCategory = 'Healthy BMI'
  else if (bmi < 30) bmiCategory = 'Overweight BMI'
  else bmiCategory = 'Obese BMI'

  const dailyWaterLiters = Number(Math.max(1.5, currentWeightKg * 0.033).toFixed(1))
  const dailyCaloriesKcal = Math.round(idealWeightKg * 28)

  return {
    age,
    heightCm,
    currentWeightKg,
    ageGroup,
    ageGroupLabel,
    matchedHeightCm,
    isInterpolated,
    isOutOfChartBounds,
    idealWeightKg,
    plus10WeightKg,
    status,
    diffFromIdealKg,
    diffFromPlus10Kg,
    bmi,
    bmiCategory,
    dailyWaterLiters,
    dailyCaloriesKcal,
  }
}

export function formatWeight(kg: number, unitSystem: 'metric' | 'imperial', decimals = 1): string {
  if (unitSystem === 'imperial') {
    return `${(kg * 2.20462).toFixed(decimals)} lbs`
  }
  // Keep .05 or .25 precision if needed, or clean 1-2 decimal formatting
  const rounded = Math.round(kg * 100) / 100
  const str = Number.isInteger(rounded * 10) ? rounded.toFixed(decimals) : rounded.toString()
  return `${str} kg`
}

export function formatWeightNumber(kg: number, unitSystem: 'metric' | 'imperial'): string {
  const val = unitSystem === 'imperial' ? kg * 2.20462 : kg
  const rounded = Math.round(val * 100) / 100
  return Number.isInteger(rounded * 10) ? rounded.toFixed(1) : rounded.toFixed(2).replace(/0$/, '')
}

export function formatHeight(cm: number, unitSystem: 'metric' | 'imperial'): string {
  if (unitSystem === 'imperial') {
    const totalInches = cm / 2.54
    const feet = Math.floor(totalInches / 12)
    const inches = Math.round(totalInches % 12)
    return inches === 12 ? `${feet + 1}'0"` : `${feet}'${inches}"`
  }
  return `${cm} cm`
}
