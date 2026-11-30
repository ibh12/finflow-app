<script setup lang="ts">
import { computed } from 'vue'
import {
  formatNaira,
  ownerApplication,
  ownerApplicationId,
  applications,
  getReadinessBreakdown,
  TIER_DETAILS,
} from './capitalWorkflow'
import KpiStrip from './KpiStrip.vue'
import WasteReductionInfo from './WasteReductionInfo.vue'
import PowerSavingsSimulator from './PowerSavingsSimulator.vue'

const selectedApplication = ownerApplication
const stages = [
  'Application Approved',
  'Bank Energy Audit & Solar Vendor Assigned',
  'Solar / Green Hardware Installed & Verified',
  'Next Tier Unlocked',
]

const stageIndex = computed(() => {
  const status = selectedApplication.value?.status
  if (status === 'Pending Review') return -1
  if (status === 'Approved - Vendor Assigned') return 1
  if (status === 'Green System Installed') return 2
  return 3
})

const approvedTotal = computed(() => {
  const application = selectedApplication.value
  if (!application) return null
  const total = application.approvedLoan + application.approvedGrant
  return total > 0 ? total : null
})

const wasteBaselineLabel = computed(() => {
  const application = selectedApplication.value
  if (!application) return '—'
  if (!application.wasteBaselineMeasured) return 'Not yet measured'
  return application.monthlyWasteKg === 0
    ? '0 kg/month · measured'
    : `${application.monthlyWasteKg.toLocaleString()} kg/month`
})
const wasteCategoryLabel = computed(() => {
  const categories = selectedApplication.value?.wasteCategories
  return categories?.length ? categories.join(', ') : 'Choose a category to start logging'
})

const completedPeers = computed(() => applications.value.filter((application) =>
  application.id !== ownerApplicationId.value
  && (application.status === 'Green System Installed'
    || application.status === 'Tier Upgraded & Funds Released')
  && application.evidenceVerified
  && application.wasteBaselineMeasured === true
  && typeof application.wasteAfterUpgradeKg === 'number'
  && Number.isFinite(application.wasteAfterUpgradeKg)
  && application.monthlyWasteKg > 0,
))

const peerWasteReductions = computed(() => completedPeers.value.map((application) =>
  ((application.monthlyWasteKg - application.wasteAfterUpgradeKg!) / application.monthlyWasteKg) * 100,
))

const peerReducedWasteByFifteen = computed(() => {
  if (peerWasteReductions.value.length < 2) return null
  const count = peerWasteReductions.value.filter((reduction) => reduction >= 15).length
  return (count / peerWasteReductions.value.length) * 100
})

const averagePeerWasteReduction = computed(() => {
  if (peerWasteReductions.value.length < 2) return null
  return peerWasteReductions.value.reduce((sum, reduction) => sum + reduction, 0)
    / peerWasteReductions.value.length
})

const nextTier = computed(() => {
  const application = selectedApplication.value
  if (!application || application.tier >= 3) return null
  return TIER_DETAILS[(application.tier + 1) as 2 | 3]
})

const nextTierCredit = computed(() => {
  const application = selectedApplication.value
  if (!application || application.tier >= 3) return 0
  return TIER_DETAILS[(application.tier + 1) as 2 | 3].loan
    - TIER_DETAILS[application.tier].loan
})

const progressPct = computed(() => {
  const application = selectedApplication.value
  if (!application) return 0
  if (application.tier >= 3) return 100
  return Math.min(100, Math.round((application.readinessScore / TIER_DETAILS[(application.tier + 1) as 2 | 3].min) * 100))
})

const fuelSavings = computed(() => {
  const application = selectedApplication.value
  if (
    !application
    || application.fuelSpendMonthly <= 0
    || typeof application.fuelSpendAfterUpgradeMonthly !== 'number'
  ) return null
  return application.fuelSpendMonthly - application.fuelSpendAfterUpgradeMonthly
})
const readinessBreakdown = computed(() => {
  const application = selectedApplication.value
  if (!application) return []
  return getReadinessBreakdown({
    ...application,
    wasteBaselineMeasured: application.wasteBaselineMeasured ?? false,
    wasteCategories: application.wasteCategories ?? [],
  })
})
const escrowMilestones = [
  { key: 'vendorQuote', label: 'Vendor quote received' },
  { key: 'baselineLog', label: 'Baseline log reviewed' },
  { key: 'installationVerified', label: 'Installation verified' },
  { key: 'escrowReleased', label: 'Green-equipment escrow released' },
] as const

const currency = formatNaira

function amountOrMissing(amount: number | null | undefined) {
  return typeof amount === 'number' && Number.isFinite(amount)
    ? currency(amount)
    : '—'
}
</script>

<template>
  <main class="relative z-10 mx-auto max-w-[1400px] space-y-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
    <header class="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div>
        <p class="text-[10px] font-semibold uppercase tracking-[0.2em] text-brand-300">Small business portal · SDG 12</p>
        <h1 class="mt-2 text-3xl font-semibold tracking-tight text-white">My Capital &amp; Impact</h1>
        <p class="mt-2 max-w-2xl text-sm text-slate-400">Track capital allocation, bank-managed green equipment and the milestones for your next financing tier.</p>
      </div>
      <span class="w-fit rounded-full border border-brand-300/10 bg-brand-300/[0.04] px-3 py-2 text-xs text-brand-200">Your business record</span>
    </header>

    <KpiStrip />

    <template v-if="selectedApplication">
      <section class="grid gap-4 lg:grid-cols-[1.3fr_0.7fr]">
        <article class="rounded-2xl border border-brand-300/15 bg-[#0b1928] p-5 shadow-xl shadow-black/10 sm:p-6">
          <div class="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p class="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">Capital breakdown</p>
              <h2 class="mt-2 text-xl font-semibold text-white">{{ selectedApplication.businessName }}</h2>
              <p class="mt-1 text-xs text-slate-500">{{ selectedApplication.sector }} · {{ selectedApplication.location }}</p>
            </div>
            <span class="rounded-full border border-brand-300/15 bg-brand-300/[0.06] px-3 py-1.5 text-xs font-semibold text-brand-200">Tier {{ selectedApplication.tier }} · {{ TIER_DETAILS[selectedApplication.tier].name }}</span>
          </div>
          <div class="mt-6 grid gap-3 sm:grid-cols-3">
            <div class="rounded-xl border border-white/[0.06] bg-black/10 p-4 sm:col-span-3">
              <p class="text-xs text-slate-500">Total approved funding</p>
              <p class="mt-1 text-3xl font-semibold tabular-nums text-white">{{ approvedTotal === null ? '—' : currency(approvedTotal) }}</p>
            </div>
            <div class="rounded-xl border border-sky-300/10 bg-sky-300/[0.035] p-4">
              <p class="text-[10px] uppercase tracking-wider text-sky-200/70">Direct cash working capital</p>
              <p class="mt-2 text-xl font-semibold tabular-nums text-sky-200">{{ amountOrMissing(selectedApplication.directCash || null) }}</p>
              <p class="mt-1 text-[10px] leading-4 text-slate-500">Recorded disbursement to the business account</p>
            </div>
            <div class="rounded-xl border border-brand-300/10 bg-brand-300/[0.035] p-4 sm:col-span-2">
              <p class="text-[10px] uppercase tracking-wider text-brand-200/70">Bank-managed green equipment escrow</p>
              <p class="mt-2 text-xl font-semibold tabular-nums text-brand-200">{{ amountOrMissing(selectedApplication.greenEscrow || null) }}</p>
              <p class="mt-1 text-[10px] leading-4 text-slate-500">Bank-managed amount recorded for green equipment</p>
            </div>
          </div>
          <div class="mt-4 flex flex-wrap gap-3 text-xs text-slate-400">
            <span>Requested: <strong class="text-white">{{ selectedApplication.requestedAmount > 0 ? currency(selectedApplication.requestedAmount) : '—' }}</strong></span>
            <span>Approved loan: <strong class="text-white">{{ amountOrMissing(selectedApplication.approvedLoan || null) }}</strong></span>
            <span>Green grant: <strong class="text-white">{{ amountOrMissing(selectedApplication.approvedGrant || null) }}</strong></span>
            <span>Current status: <strong class="text-brand-200">{{ selectedApplication.status }}</strong></span>
          </div>
        </article>

        <article class="rounded-2xl border border-white/[0.07] bg-[#0b1727]/80 p-5 sm:p-6">
          <p class="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">Operating impact</p>
          <p class="mt-3 text-sm text-slate-400">Estimated monthly generator fuel savings</p>
          <p class="mt-1 text-3xl font-semibold tabular-nums text-brand-200">{{ fuelSavings === null ? '—' : currency(fuelSavings) }}</p>
          <p class="mt-2 text-xs leading-5 text-slate-500">Measured fuel-spend change from the saved before/after record; estimates are shown separately below.</p>
          <div class="mt-5 border-t border-white/[0.06] pt-4">
            <p class="text-[10px] uppercase tracking-wider text-slate-500">Energy &amp; waste baseline</p>
            <p class="mt-2 text-xs text-slate-300">{{ selectedApplication.powerSource }} · {{ wasteBaselineLabel }}</p>
            <p class="mt-1 text-xs text-slate-500">{{ selectedApplication.wastePractice }}</p>
            <p class="mt-1 text-[10px] leading-4 text-slate-500">Waste to track: {{ wasteCategoryLabel }}</p>
            <p class="mt-3 text-xs text-slate-400">Monthly fuel spend: <strong class="text-slate-200">{{ selectedApplication.fuelSpendMonthly > 0 ? currency(selectedApplication.fuelSpendMonthly) : '—' }}</strong></p>
            <p class="mt-1 text-xs text-slate-400">Monthly revenue: <strong class="text-slate-200">{{ selectedApplication.monthlyRevenue > 0 ? currency(selectedApplication.monthlyRevenue) : '—' }}</strong></p>
            <p v-if="selectedApplication.fuelSpendAfterUpgradeMonthly != null" class="mt-1 text-xs text-slate-400">Post-upgrade fuel spend: <strong class="text-slate-200">{{ currency(selectedApplication.fuelSpendAfterUpgradeMonthly) }}</strong></p>
          </div>
        </article>
      </section>

      <PowerSavingsSimulator
        v-model:fuel-spend-monthly="selectedApplication.fuelSpendMonthly"
        v-model:weekly-fuel-litres="selectedApplication.weeklyFuelLitres"
        v-model:weekly-fuel-spend-naira="selectedApplication.weeklyFuelSpendNaira"
        v-model:generator-runtime-hours="selectedApplication.generatorRuntimeHours"
        v-model:system-size-kw="selectedApplication.systemSizeKw"
        v-model:system-cost-naira="selectedApplication.systemCostNaira"
        v-model:fuel-type="selectedApplication.fuelType"
      />

      <section class="rounded-2xl border border-white/[0.07] bg-[#0b1727]/80 p-5 sm:p-6">
        <div class="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p class="text-[10px] font-semibold uppercase tracking-[0.16em] text-brand-300">Bank green-energy installation tracker</p>
            <h2 class="mt-2 text-xl font-semibold text-white">From application to impact</h2>
          </div>
          <span class="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs text-slate-300">{{ selectedApplication.status }}</span>
        </div>
        <ol class="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <li v-for="(stage, index) in stages" :key="stage" class="relative rounded-xl border p-4" :class="index < stageIndex ? 'border-green-300/20 bg-green-300/[0.05]' : index === stageIndex ? 'border-brand-300/20 bg-brand-300/[0.05]' : 'border-white/[0.06] bg-black/10'">
            <span class="grid size-7 place-items-center rounded-full text-xs font-bold" :class="index < stageIndex ? 'bg-green-400 text-[#052016]' : index === stageIndex ? 'bg-brand-400 text-[#17140e]' : 'bg-slate-800 text-slate-500'">{{ index + 1 }}</span>
            <p class="mt-3 text-xs font-semibold leading-5" :class="index < stageIndex ? 'text-green-100' : index === stageIndex ? 'text-brand-100' : 'text-slate-500'">{{ stage }}</p>
            <p class="mt-1 text-[10px]" :class="index < stageIndex ? 'text-green-300/70' : index === stageIndex ? 'text-brand-300/70' : 'text-slate-600'">{{ index < stageIndex ? 'Complete' : index === stageIndex ? 'In progress' : 'Upcoming' }}</p>
          </li>
        </ol>
        <div class="mt-6 grid gap-5 lg:grid-cols-[1fr_auto] lg:items-end">
          <div>
            <div class="flex items-center justify-between gap-3 text-xs">
              <span class="font-semibold text-slate-200">Tier upgrade progress</span>
              <span class="tabular-nums text-brand-200">{{ selectedApplication.readinessScore }} / 100 · {{ progressPct }}% toward next threshold</span>
            </div>
            <div class="mt-2 h-2.5 overflow-hidden rounded-full bg-slate-800"><div class="h-full rounded-full bg-brand-500 transition-all" :style="{ width: `${progressPct}%` }" /></div>
            <div class="mt-3">
              <p v-if="nextTier" class="text-xs leading-5 text-slate-400">
                Document verified waste reduction and complete the next tier's clean-energy and evidence milestones to progress toward Tier {{ selectedApplication.tier + 1 }}: <strong class="text-brand-200">up to {{ currency(nextTierCredit) }} additional loan capacity</strong>. Next tier: {{ nextTier.name }}.
              </p>
              <p v-else class="text-xs text-green-200">You are at the highest tier. Keep recording verified energy and waste outcomes.</p>
              <details class="mt-3">
                <summary class="w-fit cursor-pointer text-xs font-semibold text-brand-300 underline decoration-brand-300/30 underline-offset-4">
                  What counts as waste reduction?
                </summary>
                <WasteReductionInfo compact />
              </details>
            </div>
          </div>
          <div class="rounded-xl border border-white/[0.06] bg-black/10 px-4 py-3 text-xs">
            <span class="text-slate-500">Readiness score</span>
            <strong class="ml-3 text-white">{{ selectedApplication.readinessScore }} / 100</strong>
          </div>
        </div>
      </section>
      <section class="grid gap-4 lg:grid-cols-2">
        <article class="rounded-2xl border border-white/[0.07] bg-[#0b1727]/80 p-5 sm:p-6">
          <div class="flex items-center justify-between gap-3">
            <div>
              <p class="text-[10px] font-semibold uppercase tracking-[0.16em] text-brand-300">Readiness · what-if actions</p>
              <h2 class="mt-2 text-lg font-semibold text-white">What moves your score forward?</h2>
            </div>
            <span class="rounded-full border border-white/10 px-3 py-1.5 text-xs tabular-nums text-slate-300">{{ selectedApplication.readinessScore }} / 100</span>
          </div>
          <ul class="mt-4 space-y-3">
            <li v-for="criterion in readinessBreakdown" :key="criterion.label" class="flex items-start justify-between gap-3 border-b border-white/[0.05] pb-3 last:border-0">
              <div>
                <p class="text-xs font-medium text-slate-200">{{ criterion.label }}</p>
                <p class="mt-1 text-[10px] leading-4 text-slate-500">{{ criterion.points >= criterion.maximum ? 'Recorded in your profile.' : criterion.action }}</p>
              </div>
              <span class="shrink-0 text-[10px] tabular-nums" :class="criterion.points >= criterion.maximum ? 'text-brand-200' : 'text-amber-200'">{{ criterion.points }} / {{ criterion.maximum }} pts</span>
            </li>
          </ul>
          <p class="mt-3 text-[10px] leading-4 text-slate-600">These checklist points explain declared profile readiness, not a lender decision. Verification may change eligibility.</p>
        </article>

        <article class="rounded-2xl border border-white/[0.07] bg-[#0b1727]/80 p-5 sm:p-6">
          <p class="text-[10px] font-semibold uppercase tracking-[0.16em] text-brand-300">Evidence &amp; escrow milestone log</p>
          <h2 class="mt-2 text-lg font-semibold text-white">Bank-managed green setup</h2>
          <ol class="mt-4 space-y-3">
            <li v-for="(milestone, index) in escrowMilestones" :key="milestone.key" class="flex items-center gap-3 rounded-xl border border-white/[0.05] bg-black/10 p-3">
              <span class="grid size-6 shrink-0 place-items-center rounded-full text-[10px] font-bold" :class="selectedApplication.milestones?.[milestone.key] ? 'bg-green-400 text-[#052016]' : 'bg-slate-800 text-slate-500'">{{ selectedApplication.milestones?.[milestone.key] ? '✓' : index + 1 }}</span>
              <span class="text-xs" :class="selectedApplication.milestones?.[milestone.key] ? 'text-green-100' : 'text-slate-400'">{{ milestone.label }}</span>
              <span class="ml-auto text-[9px] uppercase tracking-wide" :class="selectedApplication.milestones?.[milestone.key] ? 'text-green-300' : 'text-slate-600'">{{ selectedApplication.milestones?.[milestone.key] ? 'Complete' : 'Pending' }}</span>
            </li>
          </ol>
          <p class="mt-3 text-[10px] leading-4 text-slate-600">Milestone status follows the application record maintained in this browser.</p>
        </article>
      </section>
      <section>
        <article class="rounded-2xl border border-white/[0.07] bg-[#0b1727]/80 p-5">
          <p class="text-[10px] font-semibold uppercase tracking-[0.16em] text-brand-300">Peer Waste Reduction Benchmark</p>
          <template v-if="peerReducedWasteByFifteen !== null && averagePeerWasteReduction !== null">
            <div class="mt-4 grid grid-cols-2 gap-3">
              <div class="rounded-xl border border-white/[0.06] bg-black/10 p-4">
                <p class="text-xs text-slate-500">Completed peers reducing waste ≥15%</p>
                <p class="mt-2 text-2xl font-semibold tabular-nums text-brand-200">{{ peerReducedWasteByFifteen.toFixed(1) }}%</p>
              </div>
              <div class="rounded-xl border border-white/[0.06] bg-black/10 p-4">
                <p class="text-xs text-slate-500">Average waste reduction</p>
                <p class="mt-2 text-2xl font-semibold tabular-nums text-sky-200">{{ averagePeerWasteReduction.toFixed(1) }}%</p>
              </div>
            </div>
            <p class="mt-3 text-[10px] text-slate-600">Aggregated from {{ completedPeers.length }} completed peer records with measured baseline and post-upgrade waste. No peer identities or raw amounts are shown.</p>
          </template>
          <p v-else class="mt-3 text-sm text-slate-400">Benchmark updating as cohort reports complete.</p>
        </article>
      </section>
      <p class="text-[10px] leading-5 text-slate-600">
        Business amounts, readiness and outcomes come from this browser's active owner application. finflo.json contains aggregate context, not personal business records. External survey and macro indicators, such as Global Findex and IMF Data, are not guarantees, individual credit decisions or forecasts of your savings. Pilot savings are estimates, not guaranteed outcomes. This interface has no user authentication; production user isolation requires a secured account service.
        <a href="https://www.worldbank.org/en/publication/globalfindex" target="_blank" rel="noopener noreferrer" class="text-brand-300 underline underline-offset-2">Global Findex</a> ·
        <a href="https://data.imf.org/" target="_blank" rel="noopener noreferrer" class="text-brand-300 underline underline-offset-2">IMF Data</a>
      </p>
    </template>
    <template v-else>
      <section class="rounded-2xl border border-white/[0.07] bg-[#0b1727]/80 p-6 sm:p-8">
        <p class="text-[10px] font-semibold uppercase tracking-[0.16em] text-amber-200">No owner record found</p>
        <h2 class="mt-2 text-xl font-semibold text-white">Your business capital record is not available yet.</h2>
        <p class="mt-2 max-w-2xl text-sm leading-6 text-slate-400">The available finflo.json contains country-level indicators, not a signed-in business application or capital decisions. Submit an application to create your business record here. No other businesses are selectable in this view.</p>
      </section>
      <section>
        <article class="rounded-2xl border border-white/[0.07] bg-[#0b1727]/80 p-5">
          <p class="text-[10px] font-semibold uppercase tracking-[0.16em] text-brand-300">Peer Waste Reduction Benchmark</p>
          <p class="mt-3 text-sm text-slate-400">Benchmark updating as cohort reports complete.</p>
        </article>
      </section>
    </template>
  </main>
</template>
