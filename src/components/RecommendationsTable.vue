
<script setup lang="ts">
import type { CompanyScore } from './useFinFlowData'
import { Building2, ChevronRight, SearchCheck } from '@lucide/vue'

defineProps<{
  companies: CompanyScore[]
  selectedId: string
}>()

const emit = defineEmits<{
  select: [id: string]
}>()

function tierClass(tier: string) {
  const styles: Record<string, string> = {
    Platinum: 'border-violet-300/20 bg-violet-400/10 text-violet-200',
    Gold: 'border-brand-300/20 bg-brand-400/10 text-brand-200',
    Silver: 'border-sky-300/20 bg-sky-400/10 text-sky-200',
    Bronze: 'border-amber-300/20 bg-amber-400/10 text-amber-200',
  }

  return styles[tier] ?? 'border-slate-700 bg-slate-800 text-slate-300'
}

function scoreWidth(score: number) {
  return `${Math.min(100, Math.max(0, score * 100))}%`
}

function scoreLabel(score: number) {
  return `${(score * 100).toFixed(0)}%`
}

function handleRowKeydown(event: KeyboardEvent, id: string) {
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault()
    emit('select', id)
  }
}
</script>

<template>
  <section
    class="relative overflow-hidden rounded-2xl border border-white/[0.07] bg-slate-950/80 shadow-[0_18px_50px_rgba(2,8,23,0.25)]"
  >
    <!-- Header -->
    <div class="relative flex flex-col gap-4 border-b border-white/[0.06] px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
      <div>
        <div class="flex items-center gap-2">
          <span class="grid size-9 place-items-center rounded-xl border border-brand-300/15 bg-brand-400/[0.07] text-brand-200">
            <Building2 :size="18" />
          </span>

          <div>
            <h2 class="text-base font-semibold tracking-tight text-white">
              Company Screening
            </h2>
            <p class="mt-0.5 text-xs text-slate-500">
              Financial performance &amp; SDG 12 tiers
            </p>
          </div>
        </div>
      </div>

      <div class="flex items-center gap-2 self-start rounded-full border border-white/[0.07] bg-slate-900/80 px-3 py-1.5 sm:self-auto">
        <span class="size-1.5 rounded-full bg-brand-400" />
        <span class="text-xs font-medium text-slate-300">
          {{ companies.length }} companies
        </span>
      </div>
    </div>

    <!-- Table -->
    <div class="relative overflow-x-auto">
      <table class="w-full min-w-[760px] border-collapse text-left text-sm">
        <caption class="sr-only">
          Company financial and sustainability scores with SDG 12 tier classifications
        </caption>

        <thead>
          <tr class="border-b border-white/[0.06] bg-slate-900/50">
            <th
              scope="col"
              class="px-5 py-3.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500 sm:px-6"
            >
              Company
            </th>
            <th
              scope="col"
              class="px-4 py-3.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500"
            >
              Sector
            </th>
            <th
              scope="col"
              class="px-4 py-3.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500"
            >
              Financial
            </th>
            <th
              scope="col"
              class="px-4 py-3.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500"
            >
              Sustainability
            </th>
            <th
              scope="col"
              class="px-5 py-3.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500 sm:px-6"
            >
              SDG 12 tier
            </th>
          </tr>
        </thead>

        <tbody v-if="companies.length" class="divide-y divide-white/[0.045]">
          <tr
            v-for="item in companies"
            :key="item.id"
            tabindex="0"
            role="button"
            :aria-pressed="item.id === selectedId"
            :aria-label="`Select ${item.company}`"
            class="group cursor-pointer outline-none transition-colors duration-150 hover:bg-white/[0.025] focus-visible:bg-white/[0.04] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-400/50"
            :class="item.id === selectedId ? 'bg-brand-400/[0.045]' : ''"
            @click="emit('select', item.id)"
            @keydown="handleRowKeydown($event, item.id)"
          >
            <!-- Company -->
            <td class="px-5 py-4 sm:px-6">
              <div class="flex items-center gap-3">
                <span
                  class="grid size-9 shrink-0 place-items-center rounded-lg border transition-colors"
                  :class="
                    item.id === selectedId
                      ? 'border-brand-300/20 bg-brand-400/10 text-brand-200'
                      : 'border-white/[0.06] bg-slate-900 text-slate-400 group-hover:border-white/[0.1] group-hover:text-slate-200'
                  "
                >
                  <Building2 :size="16" />
                </span>

                <div class="min-w-0">
                  <p class="truncate font-medium text-slate-100">
                    {{ item.company }}
                  </p>
                  <p
                    v-if="item.id === selectedId"
                    class="mt-0.5 text-[10px] font-medium text-brand-300"
                  >
                    Selected company
                  </p>
                </div>
              </div>
            </td>

            <!-- Sector -->
            <td class="px-4 py-4">
              <span class="inline-block max-w-36 truncate rounded-md border border-white/[0.05] bg-slate-900/70 px-2 py-1 text-xs text-slate-400">
                {{ item.sector }}
              </span>
            </td>

            <!-- Financial score -->
            <td class="px-4 py-4">
              <div class="w-24">
                <p class="font-semibold tabular-nums text-slate-200">
                  {{ scoreLabel(item.financialScore) }}
                </p>
                <div class="mt-2 h-1 overflow-hidden rounded-full bg-slate-800">
                  <div
                    class="h-full rounded-full bg-sky-400 transition-[width] duration-500"
                    :style="{ width: scoreWidth(item.financialScore) }"
                  />
                </div>
              </div>
            </td>

            <!-- Sustainability score -->
            <td class="px-4 py-4">
              <div class="w-24">
                <p class="font-semibold tabular-nums text-brand-300">
                  {{ scoreLabel(item.sustainabilityScore) }}
                </p>
                <div class="mt-2 h-1 overflow-hidden rounded-full bg-slate-800">
                  <div
                    class="h-full rounded-full bg-brand-400 transition-[width] duration-500"
                    :style="{ width: scoreWidth(item.sustainabilityScore) }"
                  />
                </div>
              </div>
            </td>

            <!-- Tier -->
            <td class="px-5 py-4 sm:px-6">
              <div class="flex items-center justify-between gap-3">
                <span
                  class="inline-flex items-center rounded-full border px-2.5 py-1 text-[10px] font-semibold"
                  :class="tierClass(item.sdg12Tier)"
                >
                  {{ item.sdg12Tier }}
                </span>

                <ChevronRight
                  :size="15"
                  class="shrink-0 text-slate-600 transition duration-200 group-hover:translate-x-0.5 group-hover:text-brand-300"
                  :class="item.id === selectedId ? 'text-brand-300' : ''"
                />
              </div>
            </td>
          </tr>
        </tbody>

        <!-- Empty state -->
        <tbody v-else>
          <tr>
            <td colspan="5" class="px-6 py-14 text-center">
              <span class="mx-auto grid size-12 place-items-center rounded-xl border border-white/[0.06] bg-slate-900 text-slate-500">
                <SearchCheck :size="21" />
              </span>

              <p class="mt-4 text-sm font-medium text-slate-300">
                No companies to display
              </p>
              <p class="mt-1 text-xs text-slate-500">
                Companies will appear here when screening data is available.
              </p>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Footer -->
    <div class="flex items-center justify-between gap-3 border-t border-white/[0.06] bg-slate-900/40 px-5 py-3.5 sm:px-6">
      <p class="text-[11px] text-slate-500">
        Select a company to inspect its profile
      </p>

      <div class="flex items-center gap-1.5 text-[11px] font-medium text-brand-300">
        <span class="size-1.5 rounded-full bg-brand-400" />
        Screening view
      </div>
    </div>
  </section>
</template>
