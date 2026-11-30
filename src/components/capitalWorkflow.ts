import { computed, ref, watch } from 'vue'

export type FundingType = 'Loan' | 'Grant' | 'Hybrid Loan + Grant'
export type CapitalTier = 1 | 2 | 3
export type InstallationStatus =
  | 'Pending Review'
  | 'Approved - Vendor Assigned'
  | 'Green System Installed'
  | 'Tier Upgraded & Funds Released'

export interface EscrowMilestones {
  vendorQuote: boolean
  baselineLog: boolean
  installationVerified: boolean
  escrowReleased: boolean
}

export type EvidenceReviewStatus = 'Pending' | 'Verified' | 'Flagged'

export interface EvidenceReview {
  name: string
  status: EvidenceReviewStatus
  notes: string
}

export interface CapitalApplication {
  id: string
  businessName: string
  location: string
  sector: string
  monthlyRevenue: number
  bankAccount: boolean
  documentsReady: boolean
  fundingType: FundingType
  requestedAmount: number
  powerSource: string
  powerFirstFocus: boolean
  fuelSpendMonthly: number
  weeklyFuelLitres: number
  weeklyFuelSpendNaira: number
  generatorRuntimeHours: number
  systemSizeKw: number
  systemCostNaira: number
  fuelType: 'Diesel' | 'Petrol'
  monthlyWasteKg: number
  wasteBaselineMeasured?: boolean
  wasteCategories?: string[]
  wasteAfterUpgradeKg?: number | null
  fuelSpendAfterUpgradeMonthly?: number | null
  wastePractice: string
  wasteReductionPct: number
  upgrades: string[]
  evidenceFiles: string[]
  evidenceItems: EvidenceReview[]
  readinessScore: number
  tier: CapitalTier
  status: InstallationStatus
  evidenceVerified: boolean
  approvedLoan: number
  approvedGrant: number
  directCash: number
  greenEscrow: number
  milestones: EscrowMilestones
  createdAt: string
}

const EMPTY_MILESTONES: EscrowMilestones = {
  vendorQuote: false,
  baselineLog: false,
  installationVerified: false,
  escrowReleased: false,
}

export const TIER_DETAILS: Record<CapitalTier, {
  name: string
  min: number
  max: number
  loan: number
  grant: number
  rate: string
  unlock: string
  requirement: string
}> = {
  1: {
    name: 'Starter Access',
    min: 0,
    max: 49,
    loan: 1_500_000,
    grant: 500_000,
    rate: '9%',
    unlock: 'Micro-grant up to ₦500,000 or starter working-capital loan up to ₦1,500,000 at 9% p.a., plus a subsidized energy/waste audit.',
    requirement: 'Complete the business profile, confirm BVN/CAC and bank-account readiness, and declare baseline energy and waste use.',
  },
  2: {
    name: 'Transition Partner',
    min: 50,
    max: 79,
    loan: 10_000_000,
    grant: 2_500_000,
    rate: '5%',
    unlock: 'Business loan up to ₦10,000,000 at 5% p.a. plus a matching green grant up to ₦2,500,000.',
    requirement: 'Verify utility/fuel receipts and commit to a bank-managed solar/inverter installation or at least 20% waste reduction.',
  },
  3: {
    name: 'Circular Leader',
    min: 80,
    max: 100,
    loan: 35_000_000,
    grant: 7_500_000,
    rate: '2.5%',
    unlock: 'Credit line up to ₦35,000,000 at 2.5% p.a. plus a non-repayable sustainability grant up to ₦7,500,000.',
    requirement: 'Verify an active solar/clean-energy installation and document waste diversion or recycling logs.',
  },
}

function isApplication(value: unknown): value is CapitalApplication {
  if (!value || typeof value !== 'object') return false
  const record = value as Partial<CapitalApplication>
  return typeof record.id === 'string'
    && typeof record.businessName === 'string'
    && typeof record.readinessScore === 'number'
    && (record.tier === 1 || record.tier === 2 || record.tier === 3)
    && Array.isArray(record.evidenceFiles)
    && Array.isArray(record.upgrades)
    && typeof record.monthlyRevenue === 'number'
    && typeof record.fuelSpendMonthly === 'number'
    && typeof record.monthlyWasteKg === 'number'
    && typeof record.requestedAmount === 'number'
}

function loadSavedApplications(): CapitalApplication[] {
  try {
    const raw = localStorage.getItem('finflow-capital-applications')
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed) || !parsed.every(isApplication)) {
      throw new Error('Saved FinFlow applications have an invalid format.')
    }
    return parsed
      .filter((application) => !application.id.startsWith('demo-'))
      .map((application) => ({
        ...application,
        powerFirstFocus: application.powerFirstFocus ?? false,
        weeklyFuelLitres: application.weeklyFuelLitres ?? 0,
        weeklyFuelSpendNaira: application.weeklyFuelSpendNaira ?? 0,
        generatorRuntimeHours: application.generatorRuntimeHours ?? 0,
        systemSizeKw: application.systemSizeKw ?? 0,
        systemCostNaira: application.systemCostNaira ?? 0,
        fuelType: application.fuelType ?? 'Diesel',
        wasteBaselineMeasured: application.wasteBaselineMeasured ?? false,
        wasteCategories: application.wasteCategories ?? [],
        evidenceItems: application.evidenceItems?.length
          ? application.evidenceItems
          : application.evidenceFiles.map((name) => ({
            name,
            status: application.evidenceVerified ? 'Verified' as const : 'Pending' as const,
            notes: '',
          })),
        milestones: {
          ...EMPTY_MILESTONES,
          ...(application.milestones ?? {}),
        },
      }))
  } catch (error) {
    console.error('[FinFlow] Could not restore capital applications from localStorage.', error)
    return []
  }
}

function loadOwnerApplicationId(): string {
  try {
    return localStorage.getItem('finflow-owner-application-id') ?? 'aa'
  } catch (error) {
    console.error('[FinFlow] Could not restore the active business record.', error)
    return 'aa'
  }
}

export const applications = ref<CapitalApplication[]>(loadSavedApplications())
export const ownerApplicationId = ref(loadOwnerApplicationId())
export const selectedApplicationId = ref(
  applications.value.find((application) => application.id === ownerApplicationId.value)?.id
  ?? applications.value[0]?.id
  ?? '',
)
export const selectedApplication = computed(() =>
  applications.value.find((application) => application.id === selectedApplicationId.value)
  ?? applications.value[0],
)
export const ownerApplication = computed(() =>
  applications.value.find((application) => application.id === ownerApplicationId.value),
)

export function persistApplications(): boolean {
  try {
    localStorage.setItem('finflow-capital-applications', JSON.stringify(applications.value))
    localStorage.setItem('finflow-owner-application-id', ownerApplicationId.value)
    return true
  } catch (error) {
    console.error('[FinFlow] Could not persist capital applications to localStorage.', error)
    return false
  }
}

watch(applications, () => {
  persistApplications()
}, { deep: true })

export function getTier(score: number): CapitalTier {
  if (score >= 80) return 3
  if (score >= 50) return 2
  return 1
}

export interface ApplicationDraft {
  businessName: string
  location: string
  sector: string
  monthlyRevenue: number
  bankAccount: boolean
  documentsReady: boolean
  fundingType: FundingType
  requestedAmount: number
  powerSource: string
  powerFirstFocus: boolean
  fuelSpendMonthly: number
  weeklyFuelLitres: number
  weeklyFuelSpendNaira: number
  generatorRuntimeHours: number
  systemSizeKw: number
  systemCostNaira: number
  fuelType: 'Diesel' | 'Petrol'
  monthlyWasteKg: number
  wasteBaselineMeasured: boolean
  wasteCategories: string[]
  wastePractice: string
  wasteReductionPct: number
  upgrades: string[]
  evidenceFiles: string[]
}

export interface ReadinessCriterion {
  label: string
  points: number
  maximum: number
  action: string
}

export function getReadinessBreakdown(draft: ApplicationDraft): ReadinessCriterion[] {
  const baselineLogged = draft.weeklyFuelLitres > 0
    || draft.weeklyFuelSpendNaira > 0
    || draft.wasteBaselineMeasured
  const energyEvidence = draft.evidenceFiles.some((file) =>
    /energy|utility|fuel|receipt|disco/i.test(file),
  )
  const wasteEvidence = draft.evidenceFiles.some((file) =>
    /waste|recycl|log/i.test(file),
  )
  const profileComplete = Boolean(
    draft.businessName.trim() && draft.location.trim() && draft.monthlyRevenue > 0,
  )
  const hasWasteRecord = draft.wastePractice !== 'Not yet measured'
    && (draft.wasteCategories.length > 0 || draft.wasteBaselineMeasured)

  return [
    {
      label: 'Business profile',
      points: profileComplete ? 20 : 0,
      maximum: 20,
      action: 'Complete business name, location and revenue.',
    },
    {
      label: 'Bank / mobile money account',
      points: draft.bankAccount ? 15 : 0,
      maximum: 15,
      action: 'Confirm an active commercial bank or mobile money account.',
    },
    {
      label: 'BVN / CAC identity readiness',
      points: draft.documentsReady ? 10 : 0,
      maximum: 10,
      action: 'Prepare BVN and CAC / business identity documents.',
    },
    {
      label: 'Energy or waste baseline log',
      points: baselineLogged ? 15 : 0,
      maximum: 15,
      action: draft.powerFirstFocus
        ? 'Log weekly generator litres, spend or runtime.'
        : 'Measure a waste baseline or log weekly generator fuel use.',
    },
    {
      label: 'Utility / fuel evidence',
      points: energyEvidence ? 15 : 0,
      maximum: 15,
      action: 'Attach a utility bill or fuel receipt for review.',
    },
    {
      label: 'Green upgrade plan',
      points: draft.upgrades.length || draft.systemSizeKw > 0 ? 15 : 0,
      maximum: 15,
      action: 'Select a bank-managed clean-energy or efficiency upgrade.',
    },
    {
      label: 'Current clean power',
      points: draft.powerSource === 'Solar / Inverter' ? 5 : 0,
      maximum: 5,
      action: 'Record a verified clean-energy installation when available.',
    },
    {
      label: 'Waste tracking',
      points: hasWasteRecord && wasteEvidence ? 5 : 0,
      maximum: 5,
      action: 'Choose a waste category and attach a diversion or recycling log.',
    },
  ]
}

export function scoreDraft(draft: ApplicationDraft): number {
  return getReadinessBreakdown(draft).reduce((score, item) => score + item.points, 0)
}

export function formatNaira(value: number): string {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    maximumFractionDigits: 0,
  }).format(Number.isFinite(value) ? value : 0)
}

export function addApplication(draft: ApplicationDraft): CapitalApplication {
  const readinessScore = scoreDraft(draft)
  const application: CapitalApplication = {
    ...draft,
    evidenceItems: draft.evidenceFiles.map((name) => ({
      name,
      status: 'Pending',
      notes: '',
    })),
    milestones: { ...EMPTY_MILESTONES },
    id: `app-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    readinessScore,
    tier: getTier(readinessScore),
    status: 'Pending Review',
    evidenceVerified: false,
    approvedLoan: 0,
    approvedGrant: 0,
    directCash: 0,
    greenEscrow: 0,
    createdAt: new Date().toISOString(),
  }
  applications.value.unshift(application)
  ownerApplicationId.value = application.id
  selectedApplicationId.value = application.id
  return application
}
