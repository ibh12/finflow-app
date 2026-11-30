<script setup lang="ts">
import { computed, ref } from 'vue'
import { BadgeCheck, Coins, FileText, ShieldCheck } from '@lucide/vue'
import {
  applications,
  formatNaira,
  getReadinessBreakdown,
  persistApplications,
  selectedApplication,
  selectedApplicationId,
  TIER_DETAILS,
  type CapitalApplication,
  type InstallationStatus,
} from './capitalWorkflow'
import finflowData from '../../finflo.json'

type QueueFilter = 'All' | 'Pending Review' | 'Approved' | 'Installed'

const query = ref('')
const statusFilter = ref<QueueFilter>('All')
const tierFilter = ref('All')
const reviewTab = ref<'readiness' | 'evidence'>('readiness')
const saveMessage = ref('Changes save automatically')
const statuses: InstallationStatus[] = [
  'Pending Review',
  'Approved - Vendor Assigned',
  'Green System Installed',
  'Tier Upgraded & Funds Released',
]
const filters: QueueFilter[] = ['All', 'Pending Review', 'Approved', 'Installed']

const filteredApplications = computed(() => {
  const search = query.value.trim().toLowerCase()
  return applications.value.filter((application) => {
    const matchesText = !search
      || `${application.businessName} ${application.location} ${application.sector}`.toLowerCase().includes(search)
    const matchesStatus = statusFilter.value === 'All'
      || application.status === statusFilter.value
      || (statusFilter.value === 'Approved' && application.status === 'Approved - Vendor Assigned')
      || (statusFilter.value === 'Installed' && (
        application.status === 'Green System Installed'
        || application.status === 'Tier Upgraded & Funds Released'
      ))
    const matchesTier = tierFilter.value === 'All'
      || String(application.tier) === tierFilter.value
    return matchesText && matchesStatus && matchesTier
  })
})

const approvedTotal = computed(() => {
  const application = selectedApplication.value
  return application ? application.approvedLoan + application.approvedGrant : 0
})
const requestedTotal = computed(() =>
  applications.value.reduce((sum, application) => sum + application.requestedAmount, 0),
)
const approvedPortfolio = computed(() =>
  applications.value.reduce(
    (sum, application) => sum + application.approvedLoan + application.approvedGrant,
    0,
  ),
)
const totalEscrow = computed(() =>
  applications.value.reduce((sum, application) => sum + application.greenEscrow, 0),
)
const verifiedCount = computed(() =>
  applications.value.filter((application) =>
    application.evidenceItems.length > 0
    && application.evidenceItems.every((item) => item.status === 'Verified'),
  ).length,
)
const pendingCount = computed(() =>
  applications.value.filter((application) => application.status === 'Pending Review').length,
)
const tierDistribution = computed(() =>
  ([1, 2, 3] as const).map((tier) => ({
    tier,
    name: TIER_DETAILS[tier].name,
    count: applications.value.filter((application) => application.tier === tier).length,
  })),
)
const maxTierCount = computed(() =>
  Math.max(1, ...tierDistribution.value.map((item) => item.count)),
)
const readinessBreakdown = computed(() => {
  const application = selectedApplication.value
  if (!application) return []
  return getReadinessBreakdown({
    ...application,
    wasteBaselineMeasured: application.wasteBaselineMeasured ?? false,
    wasteCategories: application.wasteCategories ?? [],
  })
})

const estimatedUpgradeCost = computed(() => {
  const application = selectedApplication.value
  return application?.systemCostNaira ?? 0
})
const fundingMismatch = computed(() => {
  const application = selectedApplication.value
  return Boolean(
    application
    && application.upgrades.length
    && application.systemCostNaira > 0
    && application.requestedAmount > 0
    && application.requestedAmount < estimatedUpgradeCost.value * 0.1,
  )
})
const evidenceSummary = computed(() => {
  const items = selectedApplication.value?.evidenceItems ?? []
  if (!items.length) return 'No evidence attached'
  if (items.some((item) => item.status === 'Flagged')) return 'Evidence flagged'
  if (items.every((item) => item.status === 'Verified')) return 'All evidence verified'
  return 'Evidence review pending'
})

const incomeGroupFinance = finflowData.datasets.green_income.rows
const globalKpis = finflowData.datasets.kpis.rows[0]!
const greenSummary = finflowData.datasets.green_summary.rows[0]!

function updateStatus(status: InstallationStatus) {
  const application = selectedApplication.value
  if (!application) return
  application.status = status
  if (status === 'Tier Upgraded & Funds Released' && application.tier < 3) {
    application.tier = (application.tier + 1) as 2 | 3
    application.readinessScore = Math.max(
      application.readinessScore,
      TIER_DETAILS[application.tier].min,
    )
  }
}

function matchRequested() {
  const application = selectedApplication.value
  if (!application) return
  application.approvedLoan = application.requestedAmount
  application.approvedGrant = 0
  application.directCash = application.requestedAmount
  application.greenEscrow = 0
}

function splitLoanAndGrant() {
  const application = selectedApplication.value
  if (!application) return
  const half = Math.floor(application.requestedAmount / 2)
  application.approvedLoan = half
  application.approvedGrant = application.requestedAmount - half
  application.directCash = half
  application.greenEscrow = application.requestedAmount - half
}

function updateEvidenceReview() {
  const application = selectedApplication.value
  if (!application) return
  application.evidenceVerified = application.evidenceItems.length > 0
    && application.evidenceItems.every((item) => item.status === 'Verified')
}

function saveChanges() {
  saveMessage.value = persistApplications()
    ? 'Saved to this browser'
    : 'Save failed — check browser storage'
}

function scoreClass(score: number) {
  if (score < 40) return 'border-rose-300/15 bg-rose-300/[0.05] text-rose-200'
  if (score < 50) return 'border-amber-300/15 bg-amber-300/[0.05] text-amber-200'
  if (score < 75) return 'border-sky-300/15 bg-sky-300/[0.05] text-sky-200'
  return 'border-green-300/15 bg-green-300/[0.05] text-green-200'
}

function wasteBaselineLabel(application: CapitalApplication) {
  return application.wasteBaselineMeasured
    ? `${application.monthlyWasteKg.toLocaleString()} kg/mo`
    : 'Not yet measured'
}
</script>

<template>
  <main class="relative z-10 mx-auto max-w-[1600px] space-y-5 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
    <header class="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div>
        <p class="text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-300">SDG 12 operations portal · NGN pilot</p>
        <h1 class="mt-2 text-3xl font-semibold tracking-tight text-white">Capital Pathways Operations Desk</h1>
        <p class="mt-2 max-w-2xl text-sm text-slate-400">Review African MSME applications, verify evidence and coordinate greener production upgrades. Current pilot records and amounts are localized to Nigeria (NGN).</p>
      </div>
      <span class="w-fit rounded-xl border border-brand-300/10 bg-brand-300/[0.04] px-3 py-2 text-xs text-brand-200">{{ applications.length }} saved applications</span>
    </header>

    <p class="rounded-xl border border-white/[0.06] bg-white/[0.02] px-4 py-3 text-[11px] leading-5 text-slate-400">
      Business applications and reviewer updates are read from this browser's saved active data. finflo.json contains aggregate country and firm benchmarks only; it has no individual MSME applications, approvals or evidence files. No demo businesses are seeded.
    </p>

    <section aria-label="Funding summary" class="grid auto-rows-fr gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <article class="flex min-h-[112px] flex-col justify-between rounded-xl border border-white/10 bg-[#0b1727] p-3.5 transition hover:border-brand-300/25">
        <div class="flex items-center justify-between gap-2">
          <p class="text-[11px] font-semibold uppercase leading-4 tracking-[0.12em] text-slate-400">Applications</p>
          <span class="grid size-9 shrink-0 place-items-center rounded-lg border border-brand-300/20 bg-brand-300/10 text-brand-200">
            <FileText :size="19" aria-hidden="true" />
          </span>
        </div>
        <div class="flex items-baseline justify-between gap-2">
          <p class="text-2xl font-semibold leading-none tabular-nums text-white">{{ applications.length }}</p>
          <p class="inline-flex items-center gap-1.5 rounded-full border border-amber-300/15 bg-amber-300/[0.05] px-2.5 py-1 text-[11px] font-medium text-amber-100/90"><span class="size-1.5 rounded-full bg-amber-300" />{{ pendingCount }} awaiting review</p>
        </div>
      </article>
      <article class="flex min-h-[112px] flex-col justify-between rounded-xl border border-white/10 bg-[#0b1727] p-3.5 transition hover:border-brand-300/25">
        <div class="flex items-center justify-between gap-2">
          <p class="text-[11px] font-semibold uppercase leading-4 tracking-[0.12em] text-slate-400">Requested capital</p>
          <span class="grid size-9 shrink-0 place-items-center rounded-lg border border-brand-300/20 bg-brand-300/10 text-brand-200">
            <Coins :size="19" aria-hidden="true" />
          </span>
        </div>
        <div>
          <p class="text-2xl font-semibold leading-none tabular-nums text-brand-200">{{ requestedTotal > 0 ? formatNaira(requestedTotal) : '—' }}</p>
          <p class="mt-1.5 text-[11px] leading-4 text-slate-400">Across active applications</p>
        </div>
      </article>
      <article class="flex min-h-[112px] flex-col justify-between rounded-xl border border-white/10 bg-[#0b1727] p-3.5 transition hover:border-brand-300/25">
        <div class="flex items-center justify-between gap-2">
          <p class="text-[11px] font-semibold uppercase leading-4 tracking-[0.12em] text-slate-400">Approved capital</p>
          <span class="grid size-9 shrink-0 place-items-center rounded-lg border border-brand-300/20 bg-brand-300/10 text-brand-200">
            <BadgeCheck :size="19" aria-hidden="true" />
          </span>
        </div>
        <div>
          <p class="text-2xl font-semibold leading-none tabular-nums text-brand-200">{{ approvedPortfolio > 0 ? formatNaira(approvedPortfolio) : '—' }}</p>
          <p class="mt-1.5 inline-flex items-center gap-1.5 rounded-full border border-green-300/10 bg-green-300/[0.05] px-2.5 py-1 text-[11px] text-green-100/80"><span class="size-1.5 rounded-full bg-green-300" />Loan + grant decisions</p>
        </div>
      </article>
      <article class="flex min-h-[112px] flex-col justify-between rounded-xl border border-white/10 bg-[#0b1727] p-3.5 transition hover:border-brand-300/25">
        <div class="flex items-center justify-between gap-2">
          <p class="text-[11px] font-semibold uppercase leading-4 tracking-[0.12em] text-slate-400">Evidence verified</p>
          <span class="grid size-9 shrink-0 place-items-center rounded-lg border border-brand-300/20 bg-brand-300/10 text-brand-200">
            <ShieldCheck :size="19" aria-hidden="true" />
          </span>
        </div>
        <div>
          <div class="flex items-baseline justify-between gap-2">
            <p class="text-2xl font-semibold leading-none tabular-nums text-brand-200">{{ applications.length ? `${verifiedCount}/${applications.length}` : '—' }}</p>
            <p class="text-[11px] leading-4 text-slate-300">{{ applications.length ? `${Math.round((verifiedCount / applications.length) * 100)}% of applicant files` : '—' }}</p>
          </div>
          <div class="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-800"><div class="h-full rounded-full bg-brand-400 transition-all" :style="{ width: `${applications.length ? (verifiedCount / applications.length) * 100 : 0}%` }" /></div>
        </div>
      </article>
    </section>

    <section class="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(420px,1.15fr)]">
      <div class="min-w-0 overflow-hidden rounded-2xl border border-white/[0.07] bg-[#0b1727]/90">
        <div class="space-y-3 border-b border-white/[0.06] p-4">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 class="text-sm font-semibold text-white">Application queue</h2>
              <p class="mt-1 text-[11px] text-slate-500">Choose an applicant to open the review inspector.</p>
            </div>
            <label class="sr-only" for="application-search">Search applications</label>
            <input id="application-search" v-model="query" type="search" placeholder="Search business or location" class="w-full rounded-lg border border-white/10 bg-[#060d18] px-3 py-2 text-xs text-white outline-none focus:border-brand-400/40 sm:w-56" />
            <label class="sr-only" for="tier-filter">Filter by tier</label>
            <select id="tier-filter" v-model="tierFilter" class="w-full rounded-lg border border-white/10 bg-[#060d18] px-3 py-2 text-xs text-white outline-none focus:border-brand-400/40 sm:w-32">
              <option value="All">All tiers</option>
              <option value="1">Tier 1</option>
              <option value="2">Tier 2</option>
              <option value="3">Tier 3</option>
            </select>
          </div>
          <div class="flex flex-wrap gap-1.5" role="group" aria-label="Filter applications by status">
            <button v-for="filter in filters" :key="filter" type="button" class="rounded-lg border px-3 py-1.5 text-[11px] font-semibold transition" :class="statusFilter === filter ? 'border-brand-300/20 bg-brand-300/[0.08] text-brand-200' : 'border-white/[0.06] bg-white/[0.02] text-slate-400 hover:bg-white/[0.06]'" @click="statusFilter = filter">{{ filter }}</button>
          </div>
        </div>

        <div class="overflow-x-auto">
          <table class="w-full min-w-[690px] text-left text-xs">
            <thead class="bg-white/[0.02] text-[11px] uppercase tracking-wider text-slate-500">
              <tr><th class="px-4 py-3 font-semibold">Business name</th><th class="px-3 py-3 font-semibold">Readiness</th><th class="px-3 py-3 font-semibold">Requested</th><th class="px-3 py-3 font-semibold">Tier</th><th class="px-3 py-3 font-semibold">Status</th></tr>
            </thead>
            <tbody class="divide-y divide-white/[0.05]">
              <tr
                v-for="application in filteredApplications"
                :key="application.id"
                tabindex="0"
                class="cursor-pointer border-l-4 transition hover:bg-white/[0.035] focus:bg-white/[0.035]"
                :class="selectedApplicationId === application.id ? 'border-l-brand-400 bg-brand-400/[0.055]' : 'border-l-transparent'"
                :aria-selected="selectedApplicationId === application.id"
                @click="selectedApplicationId = application.id"
                @keydown.enter="selectedApplicationId = application.id"
              >
                <td class="px-3 py-3.5"><span class="block font-semibold text-slate-100">{{ application.businessName }}</span><span class="mt-1 block text-[11px] text-slate-500">{{ application.location }} · {{ application.sector }}</span></td>
                <td class="px-2 py-3.5"><span class="inline-flex min-w-[76px] items-center justify-center rounded-full border px-2 py-1 text-[11px] font-semibold tabular-nums" :class="scoreClass(application.readinessScore)">{{ application.readinessScore }} / 100</span></td>
                <td class="px-2 py-3.5 tabular-nums text-slate-300">{{ application.requestedAmount > 0 ? formatNaira(application.requestedAmount) : '—' }}</td>
                <td class="px-2 py-3.5 text-sky-200">Tier {{ application.tier }}</td>
                <td class="px-2 py-3.5"><span class="inline-flex max-w-36 rounded-full border border-white/10 bg-white/[0.03] px-2 py-1 text-[11px] leading-4 text-slate-300">{{ application.status }}</span></td>
              </tr>
              <tr v-if="filteredApplications.length === 0"><td colspan="5" class="px-4 py-8 text-center text-slate-500">No applications match these filters.</td></tr>
            </tbody>
          </table>
        </div>
        <div class="flex flex-wrap justify-between gap-2 border-t border-white/[0.05] px-4 py-3 text-[11px] text-slate-500">
          <span>{{ filteredApplications.length }} showing · {{ applications.length }} total</span>
          <span>Green escrow allocated: <strong class="text-brand-200">{{ totalEscrow > 0 ? formatNaira(totalEscrow) : '—' }}</strong></span>
        </div>
      </div>

      <aside v-if="selectedApplication" class="space-y-4 rounded-2xl border border-white/[0.07] bg-[#0b1727]/95 p-4 shadow-xl shadow-black/20 sm:p-5">
        <div class="flex items-start justify-between gap-3">
          <div>
            <p class="text-[11px] font-semibold uppercase tracking-wider text-brand-300">Application review</p>
            <h2 class="mt-1 text-lg font-semibold leading-6 text-white">{{ selectedApplication.businessName }}</h2>
            <p class="mt-1 text-xs text-slate-500">{{ selectedApplication.location }} · {{ selectedApplication.sector }}</p>
          </div>
          <span class="shrink-0 rounded-lg border border-sky-300/10 bg-sky-300/[0.04] px-2 py-1 text-[11px] text-sky-200">Tier {{ selectedApplication.tier }} · {{ selectedApplication.readinessScore }}</span>
        </div>

        <div role="tablist" aria-label="Application review sections" class="grid grid-cols-2 gap-1 rounded-xl border border-white/[0.06] bg-black/20 p-1">
          <button
            id="review-readiness-tab"
            type="button"
            role="tab"
            aria-controls="review-readiness-panel"
            :aria-selected="reviewTab === 'readiness'"
            class="rounded-lg px-3 py-2 text-xs font-semibold transition"
            :class="reviewTab === 'readiness' ? 'bg-brand-300/[0.12] text-brand-100 shadow-sm' : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-200'"
            @click="reviewTab = 'readiness'"
          >
            Application &amp; readiness
          </button>
          <button
            id="review-evidence-tab"
            type="button"
            role="tab"
            aria-controls="review-evidence-panel"
            :aria-selected="reviewTab === 'evidence'"
            class="rounded-lg px-3 py-2 text-xs font-semibold transition"
            :class="reviewTab === 'evidence' ? 'bg-brand-300/[0.12] text-brand-100 shadow-sm' : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-200'"
            @click="reviewTab = 'evidence'"
          >
            Evidence &amp; funding
          </button>
        </div>

        <div v-show="reviewTab === 'readiness'" id="review-readiness-panel" role="tabpanel" aria-labelledby="review-readiness-tab" class="space-y-4">
        <div class="grid grid-cols-2 gap-2 sm:grid-cols-3">
          <div class="min-h-[72px] rounded-lg border border-white/[0.06] bg-black/10 p-2.5"><span class="text-[10px] uppercase tracking-wide text-slate-500">Monthly revenue</span><strong class="mt-1 block truncate text-xs text-slate-100">{{ selectedApplication.monthlyRevenue > 0 ? formatNaira(selectedApplication.monthlyRevenue) : '—' }}</strong></div>
          <div class="min-h-[72px] rounded-lg border border-white/[0.06] bg-black/10 p-2.5"><span class="text-[10px] uppercase tracking-wide text-slate-500">Fuel spend</span><strong class="mt-1 block truncate text-xs text-slate-100">{{ selectedApplication.fuelSpendMonthly > 0 ? formatNaira(selectedApplication.fuelSpendMonthly) : '—' }}</strong><span class="block text-[10px] text-slate-600">{{ selectedApplication.weeklyFuelLitres > 0 ? `${selectedApplication.weeklyFuelLitres} L/week` : 'Fuel litres not logged' }}</span></div>
          <div class="min-h-[72px] rounded-lg border border-white/[0.06] bg-black/10 p-2.5"><span class="text-[10px] uppercase tracking-wide text-slate-500">Primary power</span><strong class="mt-1 block truncate text-xs text-slate-100">{{ selectedApplication.powerSource }}</strong></div>
          <div class="min-h-[72px] rounded-lg border border-white/[0.06] bg-black/10 p-2.5"><span class="text-[10px] uppercase tracking-wide text-slate-500">Bank / mobile</span><span class="mt-1 inline-flex rounded-full px-1.5 py-0.5 text-[10px]" :class="selectedApplication.bankAccount ? 'bg-green-300/[0.07] text-green-200' : 'bg-amber-300/[0.08] text-amber-200'">{{ selectedApplication.bankAccount ? 'Declared ready' : 'Not confirmed' }}</span></div>
          <div class="min-h-[72px] rounded-lg border border-white/[0.06] bg-black/10 p-2.5"><span class="text-[10px] uppercase tracking-wide text-slate-500">Identity status</span><span class="mt-1 inline-flex rounded-full px-1.5 py-0.5 text-[10px]" :class="selectedApplication.documentsReady ? 'bg-green-300/[0.07] text-green-200' : 'bg-amber-300/[0.08] text-amber-200'">{{ selectedApplication.documentsReady ? 'BVN / CAC ready' : 'Needs follow-up' }}</span></div>
          <div class="min-h-[72px] rounded-lg border border-white/[0.06] bg-black/10 p-2.5"><span class="text-[10px] uppercase tracking-wide text-slate-500">Waste baseline</span><strong class="mt-1 block text-xs text-slate-100">{{ wasteBaselineLabel(selectedApplication) }}</strong><span class="block truncate text-[10px] text-slate-500">{{ selectedApplication.wasteReductionPct }}% target</span><span class="block truncate text-[10px] text-slate-500">{{ selectedApplication.wasteCategories?.join(', ') || 'No starting category selected' }}</span></div>
        </div>

        <div v-if="fundingMismatch" role="alert" class="rounded-xl border border-amber-300/20 bg-amber-300/[0.06] p-3">
          <p class="text-xs font-semibold text-amber-100">Requested capital may not cover selected upgrades</p>
          <p class="mt-1 text-[11px] leading-4 text-amber-100/70">Request {{ selectedApplication.requestedAmount > 0 ? formatNaira(selectedApplication.requestedAmount) : '—' }} is below 10% of the applicant-declared system cost ({{ formatNaira(estimatedUpgradeCost) }}). Confirm the amount and vendor quote with the applicant.</p>
        </div>

        <div class="rounded-xl border border-sky-300/10 bg-sky-300/[0.025] p-3">
          <h3 class="text-xs font-semibold text-white">Readiness factors &amp; next actions</h3>
          <ul class="mt-2 space-y-2">
            <li v-for="criterion in readinessBreakdown" :key="criterion.label" class="flex items-start justify-between gap-2 text-[11px]">
              <span class="leading-4 text-slate-400">{{ criterion.points >= criterion.maximum ? criterion.label : criterion.action }}</span>
              <strong class="shrink-0 tabular-nums" :class="criterion.points >= criterion.maximum ? 'text-green-200' : 'text-amber-200'">{{ criterion.points }}/{{ criterion.maximum }}</strong>
            </li>
          </ul>
          <p class="mt-2 text-[10px] leading-4 text-slate-600">Factors describe declared readiness; verification and lender assessment remain separate.</p>
        </div>
        </div>

        <div v-show="reviewTab === 'evidence'" id="review-evidence-panel" role="tabpanel" aria-labelledby="review-evidence-tab" class="space-y-4">
        <div class="rounded-xl border border-white/[0.06] bg-black/10 p-3">
          <div class="flex items-center justify-between gap-3">
            <h3 class="text-xs font-semibold text-white">Verification evidence</h3>
            <span class="rounded-full border px-2.5 py-1 text-[10px]" :class="selectedApplication.evidenceVerified ? 'border-green-300/20 bg-green-300/[0.06] text-green-200' : 'border-amber-300/15 bg-amber-300/[0.04] text-amber-200'">{{ evidenceSummary }}</span>
          </div>
          <ul v-if="selectedApplication.evidenceItems.length" class="mt-2 space-y-2">
            <li v-for="(item, index) in selectedApplication.evidenceItems" :key="`${item.name}-${index}`" class="rounded-lg border border-white/[0.05] bg-white/[0.015] p-2.5">
              <p class="text-[11px] text-slate-300">{{ item.name }}</p>
              <p class="mt-1 text-[10px] text-amber-100/60">Filename only: no document content was uploaded to this browser demo.</p>
              <div class="mt-2 grid gap-2 sm:grid-cols-2">
                <label class="text-[10px] text-slate-500">Review status
                  <select v-model="item.status" class="mt-1 w-full rounded-md border border-white/10 bg-[#060d18] px-2 py-1.5 text-[11px] text-white" @change="updateEvidenceReview">
                    <option>Pending</option>
                    <option>Verified</option>
                    <option>Flagged</option>
                  </select>
                </label>
                <label class="text-[10px] text-slate-500">Reviewer note
                  <input v-model.trim="item.notes" maxlength="300" placeholder="Optional note" class="mt-1 w-full rounded-md border border-white/10 bg-[#060d18] px-2 py-1.5 text-[11px] text-white placeholder:text-slate-600" />
                </label>
              </div>
            </li>
          </ul>
          <p v-else class="mt-2 text-[11px] text-slate-500">No documents attached.</p>
          <p class="mt-2 text-[11px] leading-4 text-slate-600">Upgrades: {{ selectedApplication.upgrades.length ? selectedApplication.upgrades.join(', ') : 'None selected' }}</p>
        </div>

        <div class="rounded-xl border border-brand-300/10 bg-brand-300/[0.025] p-3">
          <h3 class="text-xs font-semibold text-white">Evidence &amp; escrow milestone log</h3>
          <div class="mt-2 grid gap-2 sm:grid-cols-2">
            <label class="flex items-start gap-2 rounded-lg border border-white/[0.05] bg-black/10 p-2 text-[11px] leading-4 text-slate-300">
              <input v-model="selectedApplication.milestones.vendorQuote" type="checkbox" class="mt-0.5 accent-brand-400" />
              Vendor quote received
            </label>
            <label class="flex items-start gap-2 rounded-lg border border-white/[0.05] bg-black/10 p-2 text-[11px] leading-4 text-slate-300">
              <input v-model="selectedApplication.milestones.baselineLog" type="checkbox" class="mt-0.5 accent-brand-400" />
              Baseline log reviewed
            </label>
            <label class="flex items-start gap-2 rounded-lg border border-white/[0.05] bg-black/10 p-2 text-[11px] leading-4 text-slate-300">
              <input v-model="selectedApplication.milestones.installationVerified" type="checkbox" class="mt-0.5 accent-brand-400" />
              Installation verification complete
            </label>
            <label class="flex items-start gap-2 rounded-lg border border-white/[0.05] bg-black/10 p-2 text-[11px] leading-4 text-slate-300">
              <input v-model="selectedApplication.milestones.escrowReleased" type="checkbox" class="mt-0.5 accent-brand-400" />
              Green-equipment escrow released
            </label>
          </div>
          <p class="mt-2 text-[10px] leading-4 text-slate-600">These are reviewer-maintained records only; checking a milestone does not transfer funds.</p>
        </div>

        <div class="grid grid-cols-2 gap-2 rounded-xl border border-white/[0.06] bg-black/10 p-3">
          <label class="text-[11px] leading-4 text-slate-400">Measured post-upgrade waste (kg/month)
            <input v-model.number="selectedApplication.wasteAfterUpgradeKg" type="number" min="0" placeholder="Not yet measured" class="mt-1 w-full rounded-lg border border-white/10 bg-[#060d18] px-2.5 py-2 text-xs text-white outline-none focus:border-brand-400/40" />
          </label>
          <label class="text-[11px] leading-4 text-slate-400">Measured post-upgrade fuel spend (₦/month)
            <input v-model.number="selectedApplication.fuelSpendAfterUpgradeMonthly" type="number" min="0" placeholder="Not yet measured" class="mt-1 w-full rounded-lg border border-white/10 bg-[#060d18] px-2.5 py-2 text-xs text-white outline-none focus:border-brand-400/40" />
          </label>
          <p class="col-span-2 text-[10px] leading-4 text-slate-600">Enter measured outcomes only after the installation is complete and evidence is reviewed. Peer benchmarks exclude unverified records.</p>
        </div>

        <div class="space-y-3 rounded-xl border border-brand-300/10 bg-brand-300/[0.025] p-3">
          <div class="flex flex-wrap items-center justify-between gap-2"><h3 class="text-xs font-semibold text-white">Approved capital allocation</h3>          <span class="text-[11px] text-slate-500">Total {{ approvedTotal > 0 ? formatNaira(approvedTotal) : '—' }}</span></div>
          <div class="grid grid-cols-2 gap-2">
            <label class="text-[11px] text-slate-400">Approved loan (₦)<input v-model.number="selectedApplication.approvedLoan" type="number" min="0" class="mt-1 w-full rounded-lg border border-white/10 bg-[#060d18] px-2.5 py-2 text-xs text-white outline-none focus:border-brand-400/40" /></label>
            <label class="text-[11px] text-slate-400">Approved grant (₦)<input v-model.number="selectedApplication.approvedGrant" type="number" min="0" class="mt-1 w-full rounded-lg border border-white/10 bg-[#060d18] px-2.5 py-2 text-xs text-white outline-none focus:border-brand-400/40" /></label>
            <label class="text-[11px] text-slate-400">Direct cash (₦)<input v-model.number="selectedApplication.directCash" type="number" min="0" class="mt-1 w-full rounded-lg border border-white/10 bg-[#060d18] px-2.5 py-2 text-xs text-white outline-none focus:border-brand-400/40" /></label>
            <label class="text-[11px] text-slate-400">Green equipment escrow (₦)<input v-model.number="selectedApplication.greenEscrow" type="number" min="0" class="mt-1 w-full rounded-lg border border-white/10 bg-[#060d18] px-2.5 py-2 text-xs text-white outline-none focus:border-brand-400/40" /></label>
          </div>
          <div class="flex flex-wrap gap-2">
            <button type="button" class="rounded-lg border border-white/10 px-2.5 py-1.5 text-[11px] font-semibold text-slate-300 hover:bg-white/[0.06]" @click="matchRequested">Match requested</button>
            <button type="button" class="rounded-lg border border-white/10 px-2.5 py-1.5 text-[11px] font-semibold text-slate-300 hover:bg-white/[0.06]" @click="splitLoanAndGrant">Split 50/50 loan/grant</button>
          </div>
          <p class="text-[11px] text-slate-500">Cash + escrow: <strong class="text-white">{{ selectedApplication.directCash + selectedApplication.greenEscrow > 0 ? formatNaira(selectedApplication.directCash + selectedApplication.greenEscrow) : '—' }}</strong></p>
        </div>

        <label class="block text-xs text-slate-300">Bank installation &amp; disbursement status
          <select :value="selectedApplication.status" class="mt-1.5 w-full rounded-xl border border-white/10 bg-[#060d18] px-3 py-2.5 text-xs text-white outline-none focus:border-brand-400/40" @change="updateStatus(($event.target as HTMLSelectElement).value as InstallationStatus)">
            <option v-for="status in statuses" :key="status">{{ status }}</option>
          </select>
        </label>

        <div class="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.06] pt-3">
          <span class="text-[11px]" :class="saveMessage.startsWith('Save failed') ? 'text-rose-300' : 'text-green-300/70'"><span class="mr-1.5 inline-block size-1.5 rounded-full bg-current" />{{ saveMessage }}</span>
          <button type="button" class="rounded-xl bg-brand-400 px-4 py-2.5 text-xs font-bold text-[#052016] transition hover:bg-brand-300" @click="saveChanges">Save &amp; Update Status</button>
        </div>
        <p class="text-[11px] leading-4 text-slate-600">Updates are saved in this browser and reflected in the active owner's dashboard. This local review interface does not disburse funds or authenticate reviewer access.</p>
        </div>
      </aside>
      <aside v-else class="rounded-2xl border border-white/[0.07] bg-[#0b1727]/90 p-6 text-sm text-slate-400">Select an application to review it.</aside>
    </section>

    <details class="rounded-2xl border border-white/[0.07] bg-[#0b1727]/80">
      <summary class="sticky top-20 z-30 flex cursor-pointer list-none flex-wrap items-center justify-between gap-3 rounded-t-2xl border-b border-white/[0.06] bg-[#0b1727] px-5 py-5">
        <span>
          <span class="block text-lg font-semibold text-white">Market Context &amp; Benchmarks</span>
          <span class="mt-1 block text-sm text-slate-400">Global dataset reference indicators · expand as needed</span>
        </span>
        <span class="rounded-lg border border-white/10 px-3 py-2 text-sm text-slate-300">Show / hide benchmarks</span>
      </summary>
      <div class="space-y-4 border-t border-white/[0.06] p-5 sm:p-6">
        <div class="grid gap-4 xl:grid-cols-2">
          <article class="rounded-xl border border-amber-300/10 bg-black/10 p-5">
            <div class="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p class="text-xs font-semibold uppercase tracking-[0.12em] text-amber-200">FinFlow dataset · Global</p>
                <h2 class="mt-1.5 text-xl font-semibold text-white">Why clean-energy capital matters</h2>
              </div>
              <span class="rounded-lg border border-amber-300/10 bg-amber-300/[0.04] px-3 py-1.5 text-xs text-amber-100/80">finflo.json</span>
            </div>
            <div class="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div class="rounded-xl border border-white/[0.06] bg-white/[0.025] p-4">
                <p class="text-sm font-medium text-slate-400">Adults with an account</p>
                <p class="mt-1.5 text-2xl font-semibold tabular-nums text-sky-200">{{ globalKpis.account_pct }}%</p>
                <p class="mt-1 text-xs text-slate-500">{{ globalKpis.economies }} economies</p>
              </div>
              <div class="rounded-xl border border-white/[0.06] bg-white/[0.025] p-4">
                <p class="text-sm font-medium text-slate-400">Adults without an account</p>
                <p class="mt-1.5 text-2xl font-semibold tabular-nums text-white">{{ globalKpis.unbanked_bn }}bn</p>
                <p class="mt-1 text-xs text-slate-500">Global Findex aggregate</p>
              </div>
              <div class="rounded-xl border border-white/[0.06] bg-white/[0.025] p-4">
                <p class="text-sm font-medium text-slate-400">Clean-power priority economies</p>
                <p class="mt-1.5 text-2xl font-semibold tabular-nums text-amber-200">{{ greenSummary.clean_power_countries }}</p>
                <p class="mt-1 text-xs text-slate-500">Across the global dataset</p>
              </div>
              <div class="rounded-xl border border-white/[0.06] bg-white/[0.025] p-4">
                <p class="text-sm font-medium text-slate-400">Unbanked in those economies</p>
                <p class="mt-1.5 text-2xl font-semibold tabular-nums text-brand-200">{{ greenSummary.clean_power_unbanked_m }}m</p>
                <p class="mt-1 text-xs text-slate-500">Aggregated population estimate</p>
              </div>
            </div>
          </article>
          <article class="rounded-xl border border-white/[0.07] bg-black/10 p-5">
            <div class="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p class="text-xs font-semibold uppercase tracking-[0.12em] text-sky-300">Global dataset · green_income</p>
                <h2 class="mt-1.5 text-xl font-semibold text-white">Generator use vs. formal business loans</h2>
              </div>
              <span class="text-xs text-slate-400">Share of firms · percent</span>
            </div>
            <div class="mt-5 space-y-3">
              <div v-for="group in incomeGroupFinance" :key="group.income_group" class="rounded-xl border border-white/[0.06] bg-white/[0.025] p-4">
                <p class="mb-3 text-sm font-semibold text-slate-200">{{ group.income_group }} income</p>
                <div class="grid gap-2 sm:grid-cols-2">
                  <div>
                    <div class="mb-2 flex justify-between text-sm"><span class="text-slate-400">Generator use</span><span class="font-medium text-amber-200">{{ group.firm_generator }}%</span></div>
                    <div class="h-2 overflow-hidden rounded-full bg-slate-800"><div class="h-full rounded-full bg-amber-400" :style="{ width: `${group.firm_generator}%` }" /></div>
                  </div>
                  <div>
                    <div class="mb-2 flex justify-between text-sm"><span class="text-slate-400">Bank loan</span><span class="font-medium text-brand-200">{{ group.firm_loan }}%</span></div>
                    <div class="h-2 overflow-hidden rounded-full bg-slate-800"><div class="h-full rounded-full bg-brand-400" :style="{ width: `${group.firm_loan}%` }" /></div>
                  </div>
                </div>
              </div>
            </div>
            <p class="mt-4 border-t border-white/[0.05] pt-4 text-xs leading-6 text-slate-400">
              Source: bundled finflo.json · Global Findex and World Bank Enterprise Surveys. These are global cohort benchmarks, not individual business records or credit decisions. Coverage: {{ globalKpis.economies }} economies overall; {{ greenSummary.countries_with_firm_data }} with firm data. Firm survey years: {{ greenSummary.firm_survey_year_min }}–{{ greenSummary.firm_survey_year_max }}.
            </p>
          </article>
        </div>
      </div>
    </details>
  </main>
</template>
