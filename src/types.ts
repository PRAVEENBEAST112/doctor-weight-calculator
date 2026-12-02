export type ActiveTab = 'home' | 'history' | 'chart' | 'settings'

export type AgeGroupId =
  | '15-17'
  | '18-22'
  | '23-27'
  | '28-32'
  | '33-37'
  | '38-42'
  | '43-47'
  | '48+'

export type WeightStatusType = 'Underweight' | 'Ideal Range' | 'Overweight'

export interface ChartCell {
  ideal: number
  plus10: number
}

export interface DoctorChartRow {
  heightCm: number
  bandColor: string
  values: Record<AgeGroupId, ChartCell>
}

export interface WeightCalculationResult {
  age: number
  heightCm: number
  currentWeightKg: number
  ageGroup: AgeGroupId
  ageGroupLabel: string
  matchedHeightCm: number
  isInterpolated: boolean
  isOutOfChartBounds: boolean
  idealWeightKg: number
  plus10WeightKg: number
  status: WeightStatusType
  diffFromIdealKg: number
  diffFromPlus10Kg: number
  bmi: number
  bmiCategory: string
  dailyWaterLiters: number
  dailyCaloriesKcal: number
}

export interface WeightCheckRecord {
  id: string
  checkNumber: number
  timestamp: string
  profileName: string
  personName?: string
  armyNo?: string
  rank?: string
  trade?: string
  dob?: string
  age: number
  heightCm: number
  weightKg: number
  idealKg: number
  plus10Kg: number
  bmi: number
  status: WeightStatusType
}

export interface PatientProfile {
  id: string
  name: string
  age: number
  heightCm: number
  targetWeightKg?: number
}

export interface AppSettings {
  unitSystem: 'metric' | 'imperial'
  oddHeightMode: 'interpolate' | 'nearest'
  chartStyle: 'classic' | 'modern'
  largeTextChart: boolean
  autoSaveHistory: boolean
  preventDuplicateConsecutive: boolean
  showHealthInsights: boolean
  clinicTitleSubtitle: string
  activeProfileId: string
}
