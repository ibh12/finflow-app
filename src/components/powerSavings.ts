export interface PowerSavingsInputs {
  monthlyFuelSpend: number
  weeklyFuelLitres: number
  weeklyFuelSpend: number
  runtimeHours: number
  systemSizeKw: number
  systemCostNaira: number
  fuelType: 'Diesel' | 'Petrol'
}

export interface PowerSavingsEstimate {
  savingsNaira: number | null
  avoidedFuelLitres: number | null
  avoidedEmissionsKg: number | null
  paybackMonths: number | null
}

function positiveNumber(value: number) {
  return Number.isFinite(value) ? Math.max(0, value) : 0
}

export function estimatePowerSavings(input: PowerSavingsInputs): PowerSavingsEstimate {
  const monthlyLitres = positiveNumber(input.weeklyFuelLitres) * 4.33
  const monthlySpend = positiveNumber(input.monthlyFuelSpend)
    || positiveNumber(input.weeklyFuelSpend) * 4.33
  const monthlyRuntime = Math.min(120, positiveNumber(input.runtimeHours))
  const solarEnergyKwh = positiveNumber(input.systemSizeKw) * monthlyRuntime * 0.8
  const avoidedFuelLitres = monthlyLitres > 0
    ? Math.min(monthlyLitres, solarEnergyKwh * 0.25)
    : null
  const savingsNaira = avoidedFuelLitres === null || monthlyLitres <= 0 || monthlySpend <= 0
    ? null
    : avoidedFuelLitres * (monthlySpend / monthlyLitres)
  const emissionsFactor = input.fuelType === 'Diesel' ? 2.68 : 2.31
  const avoidedEmissionsKg = avoidedFuelLitres === null
    ? null
    : avoidedFuelLitres * emissionsFactor
  const systemCost = positiveNumber(input.systemCostNaira)
  const paybackMonths = savingsNaira === null || savingsNaira <= 0 || systemCost <= 0
    ? null
    : systemCost / savingsNaira

  return { savingsNaira, avoidedFuelLitres, avoidedEmissionsKg, paybackMonths }
}
