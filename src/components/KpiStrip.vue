<script setup lang="ts">
import { computed } from 'vue'
import finflowData from '../../finflo.json'

const nigeria = computed(() =>
  finflowData.datasets.green.rows.find((row) => row.iso3 === 'NGA'),
)

function percentage(value: number | null | undefined) {
  return typeof value === 'number' && Number.isFinite(value)
    ? `${value.toFixed(1)}%`
    : '—'
}

function populationMillions(value: number | null | undefined) {
  if (typeof value !== 'number' || !Number.isFinite(value)) return '—'
  return `${Number.isInteger(value) ? value : value.toFixed(1)}m`
}

const cards = computed(() => [
  {
    label: 'Account Ownership',
    value: percentage(nigeria.value?.account),
    caption: 'Financial account access',
    accent: 'text-sky-200',
    dot: 'bg-sky-300',
  },
  {
    label: 'Firms Using Generators',
    value: percentage(nigeria.value?.firm_generator),
    caption: 'Backup power reliance',
    accent: 'text-amber-200',
    dot: 'bg-amber-300',
  },
  {
    label: 'Firms With Bank Loans',
    value: percentage(nigeria.value?.firm_loan),
    caption: 'Formal credit penetration',
    accent: 'text-brand-200',
    dot: 'bg-brand-300',
  },
  {
    label: 'Unbanked Population',
    value: populationMillions(nigeria.value?.unbanked_m),
    caption: 'Adults outside formal banking',
    accent: 'text-violet-200',
    dot: 'bg-violet-300',
  },
])
</script>

<template>
  <section aria-label="Nigeria financial inclusion benchmarks">
    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <article
        v-for="card in cards"
        :key="card.label"
        class="flex min-h-[148px] flex-col justify-between rounded-2xl border border-white/[0.07] bg-[#0b1727]/90 p-5 shadow-lg shadow-black/10"
      >
        <div class="flex items-center justify-between gap-3">
          <h2 class="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">
            {{ card.label }}
          </h2>
          <span class="size-2 shrink-0 rounded-full" :class="card.dot" aria-hidden="true" />
        </div>
        <p class="mt-4 text-3xl font-semibold tracking-tight tabular-nums" :class="card.accent">
          {{ card.value }}
        </p>
        <p class="mt-2 text-xs text-slate-500">{{ card.caption }}</p>
      </article>
    </div>
    <p class="mt-2 text-right text-[10px] text-slate-600">
      Source: finflo.json · Nigeria (NGA); firm survey year {{ nigeria?.firm_survey_year ?? '—' }} · country-level indicators
    </p>
  </section>
</template>
