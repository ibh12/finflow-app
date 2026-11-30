
<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import AOS from 'aos'
import {
  Database,
  Landmark,
  Leaf,
  Target,
  Users,
  Zap,
} from '@lucide/vue'

import finflowData from '../../finflo.json'

const datasets = finflowData.datasets

const kpi = datasets.kpis.rows[0]!
const quadrants = datasets.quadrants.rows
const readinessGroups = datasets.readiness_groups.rows
const incomeGroups = datasets.income_groups.rows
const greenSummary = datasets.green_summary.rows[0]!
const greenIncome = datasets.green_income.rows
const personLink = datasets.person_link.rows[0]!

const priorityMarkets = kpi.priority_countries
const confirmedMarkets = kpi.confident_countries
const globalFocus = ref('All')
const evidenceFocus = ref('All')
const contextFilters = [
  'All',
  'Financial Access',
  'Priority Markets',
  'Digital Reach',
  'Clean Power Finance',
]
const cardAnimations = ['fade-up', 'zoom-in-up', 'fade-right', 'fade-left', 'flip-up']

function formatMetric(value: number | null | undefined, suffix = '') {
  return value == null || !Number.isFinite(value) ? '—' : `${value}${suffix}`
}

function barWidth(value: number | null | undefined, max = 100) {
  if (value == null || !Number.isFinite(value) || max <= 0) return '0%'
  return `${Math.min(100, Math.max(0, (value / max) * 100))}%`
}

function matchesFocus(category: string, focus: string) {
  return focus === 'All' || category === focus || category === 'All'
}

const reachEfficiency = quadrants.find(
  (item) => item.quadrant === 'Reach with efficiency',
)

const launchNow = readinessGroups.find(
  (item) => item.group === 'Launch now',
)

const buildRails = readinessGroups.find(
  (item) => item.group === 'Build the rails first',
)

const lowIncome = incomeGroups.find(
  (item) => item.income_group === 'Low income',
)

const highIncome = incomeGroups.find(
  (item) => item.income_group === 'High income',
)

const lowIncomeFirmData = greenIncome.find(
  (item) => item.income_group === 'Low income',
)

const globalCards = [
  {
    label: 'Financial access',
    value: formatMetric(kpi.account_pct, '%'),
    description: 'of adults have an account.',
    supporting: kpi.account_pct == null ? 'Account access gap not available.' : `${100 - kpi.account_pct}% do not have one.`,
    icon: Landmark,
    accent: 'emerald',
    type: 'account',
    category: 'Financial Access',
  },
  {
    label: 'Priority markets',
    value: formatMetric(kpi.priority_unbanked_m, 'm'),
    description: `unbanked people across ${formatMetric(priorityMarkets)} priority markets.`,
    supporting: `${formatMetric(kpi.confident_unbanked_m, 'm')} across ${formatMetric(confirmedMarkets)} confirmed markets.`,
    icon: Target,
    accent: 'sky',
    type: 'priority',
    category: 'Priority Markets',
  },
  {
    label: 'Access + cleaner growth',
    value: reachEfficiency ? formatMetric(reachEfficiency.unbanked_m, 'm') : '—',
    description: 'unbanked people in high-exclusion, high-pressure markets.',
    supporting: reachEfficiency ? `${reachEfficiency.countries} countries identified in this group.` : 'No matching dataset record.',
    icon: Leaf,
    accent: 'emerald',
    type: 'efficiency',
    category: 'Clean Power Finance',
  },
  {
    label: 'Digital reach',
    value: launchNow ? formatMetric(launchNow.unbanked_m, 'm') : '—',
    description: `unbanked people in ${formatMetric(launchNow?.countries)} launch-now markets.`,
    supporting: buildRails ? `${buildRails.unbanked_m}m are in markets where access rails need building.` : 'No matching dataset record.',
    icon: Users,
    accent: 'violet',
    type: 'reach',
    category: 'Digital Reach',
  },
]

const evidenceCards = [
  {
    label: 'The income access gap',
    title: 'Account ownership varies sharply by income.',
    metricA: lowIncome?.account_pct ?? null,
    metricB: highIncome?.account_pct ?? null,
    nameA: 'Low income',
    nameB: 'High income',
    unit: '%',
    accentA: 'rose',
    accentB: 'emerald',
    note: 'Account ownership is adult-population weighted within each income group.',
    type: 'comparison' as const,
    category: 'Financial Access',
  },
  {
    label: 'Farmers and digital information',
    title: 'Account access is associated with greater use of digital farming information.',
    metricA: personLink?.with_account_pct ?? null,
    metricB: personLink?.without_account_pct ?? null,
    nameA: 'With an account',
    nameB: 'Without an account',
    unit: '%',
    accentA: 'sky',
    accentB: 'violet',
    note: personLink
      ? `${personLink.odds_ratio}× the odds in the survey; this is an association, not proof of cause.`
      : 'Survey comparison not available in the active dataset.',
    type: 'comparison' as const,
    category: 'Digital Reach',
  },
  {
    label: 'Clean power finance',
    title: 'Firms face energy needs alongside limited formal finance.',
    metricA: lowIncomeFirmData?.firm_generator ?? null,
    metricB: lowIncomeFirmData?.firm_loan ?? null,
    nameA: 'Firms with generators',
    nameB: 'Firms with bank loans',
    unit: '%',
    accentA: 'amber',
    accentB: 'sky',
    note: greenSummary
      ? `${greenSummary.clean_power_unbanked_m}m unbanked people live in ${greenSummary.clean_power_countries} clean-power priority countries.`
      : 'Clean-power context not available in the active dataset.',
    type: 'comparison' as const,
    category: 'Clean Power Finance',
  },
  {
    label: 'Priority market coverage',
    title: 'The dataset flags a set of markets for focused access work.',
    metricA: kpi.priority_unbanked_m,
    metricB: kpi.confident_unbanked_m,
    nameA: 'Priority-market population',
    nameB: 'Confirmed-market population',
    unit: 'm',
    accentA: 'amber',
    accentB: 'sky',
    note: 'Aggregated estimates from the bundled country dataset; not individual applicant data.',
    type: 'comparison' as const,
    category: 'Priority Markets',
    maxValue: Math.max(kpi.priority_unbanked_m, kpi.confident_unbanked_m),
  },
  {
    label: 'What a helper can do',
    title: 'Turn evidence into practical next steps.',
    actions: [
      'Start where account access gaps are largest.',
      'Make onboarding easier to understand and complete.',
      'Build around payments people already make.',
      'Pair access with measured resource-efficiency offers.',
    ],
    type: 'actions' as const,
    category: 'All',
  },
]

const visibleGlobalCards = computed(() =>
  globalCards.filter((card) => matchesFocus(card.category, globalFocus.value)),
)
const visibleEvidenceCards = computed(() =>
  evidenceCards.filter((card) => matchesFocus(card.category, evidenceFocus.value)),
)

watch([globalFocus, evidenceFocus], async () => {
  await nextTick()
  AOS.refreshHard()
})

function accentClass(accent: string) {
  const classes: Record<string, string> = {
    emerald: 'bg-brand-400',
    sky: 'bg-sky-400',
    violet: 'bg-violet-400',
    rose: 'bg-rose-400',
    amber: 'bg-amber-400',
  }

  return classes[accent] ?? 'bg-slate-400'
}

function textAccentClass(accent: string) {
  const classes: Record<string, string> = {
    emerald: 'text-brand-300',
    sky: 'text-sky-300',
    violet: 'text-violet-300',
    rose: 'text-rose-300',
    amber: 'text-amber-300',
  }

  return classes[accent] ?? 'text-slate-300'
}
</script>

<template>
  <section
    id="global-context"
    aria-labelledby="global-context-heading"
    class="mx-auto w-full max-w-7xl space-y-10 px-6"
  >
    <!-- Section heading -->
    <div class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p
          class="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-brand-300"
        >
          <span class="h-px w-6 bg-brand-400/70"></span>
          Why this matters
        </p>

        <h2
          id="global-context-heading"
          class="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl"
        >
          Global context
        </h2>

        <p class="mt-3 max-w-xl text-sm leading-6 text-slate-400">
          Financial access and resource-smart growth are connected challenges.
          These indicators show where opportunity and barriers overlap.
        </p>
      </div>

      <div
        class="inline-flex w-fit items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-2 text-xs text-slate-400"
      >
        <Database :size="14" class="text-brand-300" />
        {{ formatMetric(kpi.economies) }} economies
      </div>
    </div>

    <div class="flex flex-wrap gap-2" role="group" aria-label="Filter global context">
      <button
        v-for="filter in contextFilters"
        :key="filter"
        type="button"
        class="rounded-full border px-3 py-1.5 text-[10px] font-semibold transition"
        :class="globalFocus === filter ? 'border-brand-300/25 bg-brand-300/[0.09] text-brand-200' : 'border-white/[0.08] bg-white/[0.025] text-slate-400 hover:bg-white/[0.06]'"
        :aria-pressed="globalFocus === filter"
        @click="globalFocus = filter"
      >
        {{ filter }}
      </button>
    </div>

    <!-- Global KPI cards -->
    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <article
        v-for="(card, index) in visibleGlobalCards"
        :key="card.label"
        :data-aos="cardAnimations[index % cardAnimations.length]"
        :data-aos-delay="index * 75"
        class="group relative flex min-h-[285px] flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0b1928] p-5 shadow-lg shadow-black/20 transition duration-300 hover:-translate-y-1 hover:border-white/15 hover:shadow-xl sm:p-6"
      >
        <div class="relative flex items-center justify-between">
          <p class="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">
            {{ card.label }}
          </p>

          <span
            class="grid h-9 w-9 place-items-center rounded-xl border border-white/10 bg-slate-950/70 text-slate-300"
          >
            <component :is="card.icon" :size="17" />
          </span>
        </div>

        <div class="relative mt-7">
          <p class="text-4xl font-semibold tracking-tight text-white sm:text-5xl">
            {{ card.value }}
          </p>

          <p class="mt-3 text-sm leading-6 text-slate-400">
            {{ card.description }}
          </p>

          <p class="mt-2 text-xs leading-5 text-slate-500">
            {{ card.supporting }}
          </p>
        </div>

        <!-- Account ownership visual -->
        <div
          v-if="card.type === 'account'"
          role="img"
          :aria-label="`${formatMetric(kpi.account_pct, '%')} account ownership`"
          class="relative mt-auto pt-6"
        >
          <div class="flex h-2 overflow-hidden rounded-full bg-slate-800">
            <div
              class="bg-brand-400"
              :style="{ width: barWidth(kpi.account_pct) }"
            ></div>
            <div
              class="bg-slate-600"
              :style="{ width: barWidth(kpi.account_pct == null ? null : 100 - kpi.account_pct) }"
            ></div>
          </div>

          <div class="mt-2 flex justify-between text-[11px] text-slate-500">
            <span>Account access</span>
            <span>No account</span>
          </div>
        </div>

        <!-- Priority markets visual -->
        <div
          v-else-if="card.type === 'priority'"
          role="img"
          :aria-label="`${formatMetric(confirmedMarkets)} confirmed markets out of ${formatMetric(priorityMarkets)} priority markets`"
          class="relative mt-auto pt-6"
        >
          <div class="flex h-2 overflow-hidden rounded-full bg-slate-800">
            <div
              class="bg-sky-400"
              :style="{ width: barWidth(confirmedMarkets, priorityMarkets) }"
            ></div>
          </div>

          <div class="mt-2 flex justify-between text-[11px] text-slate-500">
            <span>Confirmed</span>
            <span>{{ formatMetric(confirmedMarkets) }} / {{ formatMetric(priorityMarkets) }}</span>
          </div>
        </div>

        <!-- High exclusion and pressure visual -->
        <div
          v-else-if="card.type === 'efficiency'"
          role="img"
          :aria-label="`${formatMetric(reachEfficiency?.countries)} of ${formatMetric(kpi.economies)} economies in the reach with efficiency group`"
          class="relative mt-auto pt-6"
        >
          <div class="h-2 overflow-hidden rounded-full bg-slate-800">
            <div
              class="h-full rounded-full bg-brand-400"
              :style="{
                width: barWidth(reachEfficiency?.countries, kpi.economies),
              }"
            ></div>
          </div>

          <div class="mt-2 flex justify-between text-[11px] text-slate-500">
            <span>Countries in group</span>
            <span>{{ formatMetric(reachEfficiency?.countries) }} / {{ formatMetric(kpi.economies) }}</span>
          </div>
        </div>

        <!-- Readiness groups visual -->
        <div
          v-else
          role="img"
          :aria-label="`Launch now: ${formatMetric(launchNow?.unbanked_m)} million; build access rails: ${formatMetric(buildRails?.unbanked_m)} million`"
          class="relative mt-auto space-y-3 pt-5"
        >
          <div>
            <div class="mb-1 flex justify-between text-[11px] text-slate-500">
              <span>Launch now</span>
              <strong class="text-sky-300">{{ formatMetric(launchNow?.unbanked_m, 'm') }}</strong>
            </div>
            <div class="h-1.5 overflow-hidden rounded-full bg-slate-800">
              <div
                class="h-full rounded-full bg-sky-400"
                :style="{ width: barWidth(launchNow?.unbanked_m, buildRails?.unbanked_m ?? 1) }"
              ></div>
            </div>
          </div>

          <div>
            <div class="mb-1 flex justify-between text-[11px] text-slate-500">
              <span>Build access rails</span>
              <strong class="text-violet-300">{{ formatMetric(buildRails?.unbanked_m, 'm') }}</strong>
            </div>
            <div class="h-1.5 overflow-hidden rounded-full bg-slate-800">
              <div
                class="h-full rounded-full bg-violet-400"
                :style="{ width: barWidth(buildRails?.unbanked_m, buildRails?.unbanked_m ?? 1) }"
              ></div>
            </div>
          </div>
        </div>
      </article>
    </div>

    <!-- Evidence for action -->
    <div class="space-y-6">
      <div>
        <p
          class="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-brand-300"
        >
          <span class="h-px w-6 bg-brand-400/70"></span>
          Evidence for action
        </p>

        <h3 class="mt-3 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
          Where inclusion and resource-smart finance meet
        </h3>
        <div class="mt-4 flex flex-wrap gap-2" role="group" aria-label="Filter evidence for action">
          <button
            v-for="filter in contextFilters"
            :key="filter"
            type="button"
            class="rounded-full border px-3 py-1.5 text-[10px] font-semibold transition"
            :class="evidenceFocus === filter ? 'border-brand-300/25 bg-brand-300/[0.09] text-brand-200' : 'border-white/[0.08] bg-white/[0.025] text-slate-400 hover:bg-white/[0.06]'"
            :aria-pressed="evidenceFocus === filter"
            @click="evidenceFocus = filter"
          >
            {{ filter }}
          </button>
        </div>
      </div>

      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <article
          v-for="(card, index) in visibleEvidenceCards"
          :key="card.label"
          :data-aos="cardAnimations[index % cardAnimations.length]"
          :data-aos-delay="index * 75"
          class="flex min-h-[300px] flex-col rounded-2xl border border-white/[0.08] bg-[#0b1928] p-5 shadow-lg shadow-black/20 transition duration-300 hover:border-white/15 sm:p-6"
        >
          <p class="text-xs font-semibold uppercase tracking-[0.15em] text-slate-400">
            {{ card.label }}
          </p>

          <h4 class="mt-3 text-lg font-semibold leading-6 text-white">
            {{ card.title }}
          </h4>

          <!-- Comparison cards -->
          <div
            v-if="card.type === 'comparison'"
            role="img"
            :aria-label="`${card.nameA}: ${formatMetric(card.metricA, card.unit)}; ${card.nameB}: ${formatMetric(card.metricB, card.unit)}`"
            class="mt-auto space-y-4 pt-6"
          >
            <div>
              <div class="mb-2 flex items-center justify-between gap-3 text-xs">
                <span class="text-slate-500">{{ card.nameA }}</span>
                <strong :class="textAccentClass(card.accentA)">
                  {{ formatMetric(card.metricA, card.unit) }}
                </strong>
              </div>

              <div class="h-2 overflow-hidden rounded-full bg-slate-800">
                <div
                  class="h-full rounded-full transition-all"
                  :class="accentClass(card.accentA)"
                  :style="{ width: barWidth(card.metricA) }"
                ></div>
              </div>
            </div>

            <div>
              <div class="mb-2 flex items-center justify-between gap-3 text-xs">
                <span class="text-slate-500">{{ card.nameB }}</span>
                <strong :class="textAccentClass(card.accentB)">
                  {{ formatMetric(card.metricB, card.unit) }}
                </strong>
              </div>

              <div class="h-2 overflow-hidden rounded-full bg-slate-800">
                <div
                  class="h-full rounded-full transition-all"
                  :class="accentClass(card.accentB)"
                  :style="{ width: barWidth(card.metricB) }"
                ></div>
              </div>
            </div>

            <p class="text-xs leading-5 text-slate-500">
              {{ card.note }}
            </p>
          </div>

          <!-- Action card -->
          <ol
            v-else
            class="mt-auto space-y-3 pt-6 text-sm leading-5 text-slate-300"
          >
            <li
              v-for="(action, actionIndex) in card.actions"
              :key="action"
              class="flex gap-3"
            >
              <span class="font-semibold tabular-nums text-brand-300">
                0{{ actionIndex + 1 }}
              </span>
              <span>{{ action }}</span>
            </li>
          </ol>
        </article>
      </div>
    </div>

    <!-- Data coverage -->
    <div
      class="grid grid-cols-1 gap-4 rounded-2xl border border-white/[0.08] bg-white/[0.025] p-5 sm:grid-cols-3 sm:p-6"
    >
      <div>
        <p class="text-xs font-semibold uppercase tracking-[0.15em] text-slate-500">
          Dataset coverage
        </p>
        <p class="mt-2 text-2xl font-semibold text-white">
          {{ formatMetric(kpi.economies) }}
          <span class="text-sm font-medium text-slate-500">economies</span>
        </p>
        <p class="mt-1 text-xs leading-5 text-slate-500">
          {{ formatMetric(kpi.adults_bn, 'bn') }} adults · {{ formatMetric(kpi.unbanked_bn, 'bn') }} without accounts
        </p>
      </div>

      <div>
        <p class="text-xs font-semibold uppercase tracking-[0.15em] text-slate-500">
          Survey period
        </p>
        <p class="mt-2 text-2xl font-semibold text-white">—</p>
        <p class="mt-1 text-xs leading-5 text-slate-500">
          Survey year is not populated in the active KPI dataset.
        </p>
      </div>

      <div>
        <p class="text-xs font-semibold uppercase tracking-[0.15em] text-slate-500">
          Model coverage
        </p>
        <p class="mt-2 text-2xl font-semibold text-white">
          {{ formatMetric(kpi.coverage_pct, '%') }}
        </p>
        <p class="mt-1 text-xs leading-5 text-slate-500">
          Dataset-reported coverage; model estimates have uncertainty.
        </p>
      </div>
    </div>

    <!-- Limitations -->
    <div class="flex items-start gap-3 rounded-xl border border-white/[0.07] bg-slate-900/50 px-4 py-4">
      <Zap :size="16" class="mt-0.5 shrink-0 text-amber-300" />

      <div class="space-y-1 text-xs leading-5 text-slate-500">
        <p>
          <strong class="text-slate-300">Interpretation:</strong>
          These bundled country-level patterns and survey associations are context only, not proof of
          cause, individual predictions, credit decisions or financing guarantees.
        </p>
        <p>
          <strong class="text-slate-300">Green data:</strong>
          Firm survey years vary by country. Energy savings and emissions
          reductions should be measured in pilots rather than assumed.
        </p>
      </div>
    </div>

    <p class="text-xs leading-5 text-slate-500">
      Global indicators provide context; they do not change the selected
      company’s score or represent an individual’s financial outcome.
      Pilot fuel/emissions calculations are estimates, not guaranteed savings.
      References:
      <a href="https://www.worldbank.org/en/publication/globalfindex" target="_blank" rel="noopener noreferrer" class="text-brand-300 underline underline-offset-2">Global Findex</a> (bundled source) and
      <a href="https://data.imf.org/" target="_blank" rel="noopener noreferrer" class="text-brand-300 underline underline-offset-2">IMF Data</a> (external context only).
    </p>
  </section>
</template>
