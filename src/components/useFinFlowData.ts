
import { ref, computed, onMounted } from 'vue'

export interface CompanyScore {
  id: string
  company: string
  sector: string
  financialScore: number
  sustainabilityScore: number
  readinessScore: number
  sdg12Tier: string
}

const FALLBACK_COMPANIES: CompanyScore[] = [
  {
    id: 'cmp-001',
    company: 'GreenGrid Manufacturing',
    sector: 'Industrials',
    financialScore: 0.81,
    sustainabilityScore: 0.74,
    readinessScore: 0.78,
    sdg12Tier: 'Gold',
  },
  {
    id: 'cmp-002',
    company: 'Solaris Agro Foods',
    sector: 'Consumer Goods',
    financialScore: 0.69,
    sustainabilityScore: 0.79,
    readinessScore: 0.74,
    sdg12Tier: 'Gold',
  },
  {
    id: 'cmp-003',
    company: 'Northern Grid Logistics',
    sector: 'Supply Chain',
    financialScore: 0.73,
    sustainabilityScore: 0.56,
    readinessScore: 0.65,
    sdg12Tier: 'Silver',
  },
]

const REQUEST_TIMEOUT_MS = 10_000

function isValidCompany(value: unknown): value is CompanyScore {
  if (!value || typeof value !== 'object') return false

  const company = value as Partial<CompanyScore>

  return (
    typeof company.id === 'string' &&
    company.id.trim().length > 0 &&
    typeof company.company === 'string' &&
    company.company.trim().length > 0 &&
    typeof company.sector === 'string' &&
    typeof company.financialScore === 'number' &&
    Number.isFinite(company.financialScore) &&
    company.financialScore >= 0 &&
    company.financialScore <= 1 &&
    typeof company.sustainabilityScore === 'number' &&
    Number.isFinite(company.sustainabilityScore) &&
    company.sustainabilityScore >= 0 &&
    company.sustainabilityScore <= 1 &&
    typeof company.readinessScore === 'number' &&
    Number.isFinite(company.readinessScore) &&
    company.readinessScore >= 0 &&
    company.readinessScore <= 1 &&
    typeof company.sdg12Tier === 'string'
  )
}

function validateCompanies(data: unknown): CompanyScore[] {
  if (!Array.isArray(data)) return []

  const validCompanies = data.filter(isValidCompany)
  const uniqueIds = new Set<string>()

  return validCompanies.filter((company) => {
    if (uniqueIds.has(company.id)) return false
    uniqueIds.add(company.id)
    return true
  })
}

export function useFinFlowData() {
  const companies = ref<CompanyScore[]>([...FALLBACK_COMPANIES])
  const selectedId = ref<string>(FALLBACK_COMPANIES[0]?.id ?? '')

  const wasteReduction = ref<number>(15)
  const energyInvestment = ref<number>(20)

  const isFallback = ref<boolean>(true)
  const loading = ref<boolean>(true)

  onMounted(async () => {
    const controller = new AbortController()
    const timeout = window.setTimeout(
      () => controller.abort(),
      REQUEST_TIMEOUT_MS,
    )

    try {
      const response = await fetch('/scores.json', {
        signal: controller.signal,
        cache: 'no-cache',
      })

      if (!response.ok) {
        throw new Error(`Failed to load scores: ${response.status}`)
      }

      const rawData: unknown = await response.json()
      const data = validateCompanies(rawData)

      if (data.length > 0) {
        companies.value = data
        selectedId.value = data[0]?.id ?? ''
        isFallback.value = false
      }
    } catch (error) {
      isFallback.value = true

      if (import.meta.env.DEV) {
        console.warn(
          '[FinFlow] Using fallback company scores.',
          error,
        )
      }
    } finally {
      window.clearTimeout(timeout)
      loading.value = false
    }
  })

  const activeCompany = computed<CompanyScore>(() => {
    return (
      companies.value.find(
        (company) => company.id === selectedId.value,
      ) ??
      companies.value[0] ??
      FALLBACK_COMPANIES[0]!
    )
  })

  const projectedSustainability = computed<number>(() => {
    const base = activeCompany.value.sustainabilityScore * 100

    const gain =
      wasteReduction.value * 0.35 +
      energyInvestment.value * 0.4

    return Math.min(
      99,
      Math.round((base + gain) * 10) / 10,
    )
  })

  const projectedReadiness = computed<number>(() => {
    const financial =
      activeCompany.value.financialScore * 100

    return (
      Math.round(
        ((financial + projectedSustainability.value) / 2) * 10,
      ) / 10
    )
  })

  const estimatedSavingsUsd = computed<number>(() => {
    return Math.round(
      wasteReduction.value * 4200 +
      energyInvestment.value * 5500,
    )
  })

  const creditUnlockUsd = computed<number>(() => {
    const multiplier =
      projectedReadiness.value >= 75 ? 12_000 : 7_500

    return Math.round(
      projectedReadiness.value * multiplier,
    )
  })

  return {
    companies,
    selectedId,
    activeCompany,
    wasteReduction,
    energyInvestment,
    projectedSustainability,
    projectedReadiness,
    estimatedSavingsUsd,
    creditUnlockUsd,
    isFallback,
    loading,
  }
}
