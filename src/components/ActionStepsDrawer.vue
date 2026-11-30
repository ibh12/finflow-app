
<script setup lang="ts">
import { computed, onMounted, onUnmounted, watch } from 'vue'
import {
  X,
  Leaf,
  Zap,
  FileText,
  BadgeDollarSign,
  ArrowRight,
  ShieldCheck,
  ClipboardCheck,
  Building2,
} from '@lucide/vue'
import type { CompanyScore } from './useFinFlowData'

const props = defineProps<{
  open: boolean
  company: CompanyScore
  wasteReduction: number
  energyInvestment: number
  creditUnlockUsd: number
}>()

const emit = defineEmits<{
  close: []
}>()

const steps = computed(() => {
  const isLowWaste = props.wasteReduction < 20
  const isLowEnergy = props.energyInvestment < 20

  return [
    {
      number: '01',
      category: 'CIRCULARITY',
      title: 'Audit material scrap & offcuts',
      detail: isLowWaste
        ? `Raise Material Waste Reduction above 20% (currently ${props.wasteReduction}%) by sorting high-volume offcuts and reusing packaging streams.`
        : `Lock in your ${props.wasteReduction}% waste reduction target with monthly floor logs and supplier take-back agreements.`,
      icon: Leaf,
      accent: 'emerald',
      status: isLowWaste ? 'Opportunity' : 'Maintain',
    },
    {
      number: '02',
      category: 'ENERGY EFFICIENCY',
      title: 'Upgrade high-load energy assets',
      detail: isLowEnergy
        ? `Increase Energy Efficiency Investment past 20% (currently ${props.energyInvestment}%) through an energy audit and prioritised efficiency upgrades.`
        : `Track kWh per unit produced against your ${props.energyInvestment}% investment plan to verify performance and payback.`,
      icon: Zap,
      accent: 'amber',
      status: isLowEnergy ? 'Opportunity' : 'Maintain',
    },
    {
      number: '03',
      category: 'FINANCIAL READINESS',
      title: 'Prepare your lender-ready profile',
      detail: `Pair ${props.company.company}'s ${(props.company.financialScore * 100).toFixed(0)}% financial score with its ${props.company.sdg12Tier} SDG 12 tier. Include financial statements, efficiency records, and supporting evidence.`,
      icon: FileText,
      accent: 'sky',
      status: 'Prepare',
    },
    {
      number: '04',
      category: 'FINANCING',
      title: 'Explore green financing',
      detail: 'Use documented efficiency improvements and verified savings to discuss suitable green working-capital or equipment financing with a qualified lender.',
      icon: BadgeDollarSign,
      accent: 'violet',
      status: 'Next step',
    },
  ]
})

const financialScorePercent = computed(() =>
  Math.min(100, Math.max(0, props.company.financialScore * 100))
)

const creditAmountFormatted = computed(() =>
  Math.max(0, props.creditUnlockUsd).toLocaleString()
)

const tierColor = computed(() => {
  const tier = props.company.sdg12Tier.toLowerCase()

  if (tier.includes('platinum')) return 'text-cyan-200'
  if (tier.includes('gold')) return 'text-amber-200'
  if (tier.includes('silver')) return 'text-slate-200'

  return 'text-brand-200'
})

function closePanel() {
  emit('close')
}

function handleKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && props.open) {
    closePanel()
  }
}

watch(
  () => props.open,
  (isOpen) => {
    if (typeof document !== 'undefined') {
      document.body.style.overflow = isOpen ? 'hidden' : ''
    }
  },
  { immediate: true }
)

onMounted(() => {
  window.addEventListener('keydown', handleKeydown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown)

  if (typeof document !== 'undefined') {
    document.body.style.overflow = ''
  }
})
</script>

<template>
  <Teleport to="body">
    <Transition
      enter-active-class="transition duration-300 ease-out"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition duration-200 ease-in"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-if="open"
        class="fixed inset-0 z-[100] flex justify-end bg-[#020811]/85"
        @click.self="closePanel"
      >
        <Transition
          appear
          enter-active-class="transition duration-300 ease-out"
          enter-from-class="translate-x-full"
          enter-to-class="translate-x-0"
          leave-active-class="transition duration-200 ease-in"
          leave-from-class="translate-x-0"
          leave-to-class="translate-x-full"
        >
          <aside
            v-if="open"
            role="dialog"
            aria-modal="true"
            aria-labelledby="action-plan-title"
            class="relative flex h-full w-full max-w-xl flex-col overflow-hidden border-l border-white/[0.08] bg-[#071321] text-slate-100 shadow-xl"
          >
            <!-- Header -->
            <header class="relative shrink-0 border-b border-white/[0.07] px-5 pb-5 pt-6 sm:px-7">
              <div class="flex items-start justify-between gap-4">
                <div class="flex min-w-0 items-center gap-3">
                  <div
                    class="grid size-12 shrink-0 place-items-center rounded-2xl border border-brand-300/15 bg-brand-300/[0.07] text-brand-200"
                  >
                    <ClipboardCheck :size="23" />
                  </div>

                  <div class="min-w-0">
                    <p
                      class="text-[10px] font-bold uppercase tracking-[0.2em] text-brand-300"
                    >
                      FinFlow · Action plan
                    </p>

                    <h2
                      id="action-plan-title"
                      class="mt-1 text-xl font-semibold tracking-tight text-white sm:text-2xl"
                    >
                      SDG 12 roadmap
                    </h2>
                  </div>
                </div>

                <button
                  type="button"
                  aria-label="Close action plan"
                  class="grid size-10 shrink-0 place-items-center rounded-xl border border-white/[0.08] bg-white/[0.03] text-slate-400 transition hover:border-white/15 hover:bg-white/[0.08] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-300"
                  @click="closePanel"
                >
                  <X :size="19" />
                </button>
              </div>

              <!-- Company summary -->
              <div
                class="mt-6 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4 sm:p-5"
              >
                <div class="flex items-start gap-3">
                  <div
                    class="grid size-10 shrink-0 place-items-center rounded-xl border border-sky-300/15 bg-sky-300/[0.06] text-sky-200"
                  >
                    <Building2 :size="19" />
                  </div>

                  <div class="min-w-0 flex-1">
                    <h3 class="truncate text-base font-semibold text-white">
                      {{ company.company }}
                    </h3>

                    <p class="mt-1 text-xs text-slate-400">
                      {{ company.sector }}
                    </p>
                  </div>

                  <span
                    class="shrink-0 rounded-full border border-brand-300/15 bg-brand-300/[0.06] px-2.5 py-1 text-[10px] font-semibold"
                    :class="tierColor"
                  >
                    {{ company.sdg12Tier }} tier
                  </span>
                </div>

                <div class="mt-5 grid grid-cols-2 gap-3">
                  <div>
                    <div class="flex items-center justify-between gap-2">
                      <span class="text-[11px] text-slate-400">
                        Financial score
                      </span>

                      <span class="text-xs font-semibold text-white">
                        {{ financialScorePercent.toFixed(0) }}%
                      </span>
                    </div>

                    <div class="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-800">
                      <div
                        class="h-full rounded-full bg-sky-300 transition-all duration-500"
                        :style="{ width: `${financialScorePercent}%` }"
                      />
                    </div>
                  </div>

                  <div>
                    <div class="flex items-center justify-between gap-2">
                      <span class="text-[11px] text-slate-400">
                        Waste reduction
                      </span>

                      <span class="text-xs font-semibold text-white">
                        {{ wasteReduction }}%
                      </span>
                    </div>

                    <div class="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-800">
                      <div
                        class="h-full rounded-full bg-brand-300 transition-all duration-500"
                        :style="{
                          width: `${Math.min(100, Math.max(0, wasteReduction))}%`
                        }"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <!-- Plan progress -->
              <div class="mt-5 flex items-center justify-between">
                <p class="text-xs font-semibold text-slate-300">
                  Your recommended roadmap
                </p>

                <span class="text-[11px] text-slate-500">
                  {{ steps.length }} actions
                </span>
              </div>
            </header>

            <!-- Scrollable timeline -->
            <div class="relative flex-1 overflow-y-auto overscroll-contain px-5 py-6 sm:px-7">
              <ol class="relative">
                <li
                  v-for="(item, index) in steps"
                  :key="item.number"
                  class="relative pb-7 last:pb-0"
                >
                  <!-- Timeline connector -->
                  <div
                    v-if="index !== steps.length - 1"
                    aria-hidden="true"
                    class="absolute bottom-0 left-[19px] top-10 w-px bg-white/10"
                  />

                  <div class="relative flex gap-4">
                    <!-- Step icon -->
                    <div
                      class="relative z-10 grid size-10 shrink-0 place-items-center rounded-xl border"
                      :class="{
                        'border-brand-300/20 bg-brand-300/[0.07] text-brand-200': item.accent === 'emerald',
                        'border-amber-300/20 bg-amber-300/[0.07] text-amber-200': item.accent === 'amber',
                        'border-sky-300/20 bg-sky-300/[0.07] text-sky-200': item.accent === 'sky',
                        'border-violet-300/20 bg-violet-300/[0.07] text-violet-200': item.accent === 'violet',
                      }"
                    >
                      <component :is="item.icon" :size="19" />
                    </div>

                    <!-- Step content -->
                    <div class="min-w-0 flex-1">
                      <div class="flex flex-wrap items-center gap-2">
                        <span
                          class="text-[10px] font-bold tracking-[0.16em] text-slate-500"
                        >
                          {{ item.category }}
                        </span>

                        <span
                          class="rounded-full border border-white/[0.07] bg-white/[0.025] px-2 py-0.5 text-[9px] font-semibold text-slate-400"
                        >
                          {{ item.status }}
                        </span>
                      </div>

                      <h3 class="mt-2 text-sm font-semibold leading-6 text-white sm:text-base">
                        {{ item.title }}
                      </h3>

                      <p class="mt-2 text-xs leading-6 text-slate-400 sm:text-sm">
                        {{ item.detail }}
                      </p>

                      <div
                        v-if="index === 0"
                        class="mt-3 inline-flex items-center gap-2 rounded-lg border border-brand-300/10 bg-brand-300/[0.035] px-3 py-2 text-[10px] text-brand-200/80"
                      >
                        <Leaf :size="13" />
                        Start with measurable operational improvements
                      </div>
                    </div>

                    <!-- Step number -->
                    <span class="hidden pt-1 text-xs font-semibold tabular-nums text-slate-600 sm:block">
                      {{ item.number }}
                    </span>
                  </div>
                </li>
              </ol>

              <!-- Financing estimate -->
              <div
                class="mt-2 overflow-hidden rounded-2xl border border-brand-300/15 bg-[#111d29]"
              >
                <div class="p-4 sm:p-5">
                  <div class="flex items-center gap-2">
                    <BadgeDollarSign :size="17" class="text-brand-200" />

                    <p class="text-xs font-semibold text-brand-200">
                      Estimated credit potential
                    </p>
                  </div>

                  <p class="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                    ${{ creditAmountFormatted }}
                  </p>

                  <p class="mt-2 text-xs leading-5 text-slate-400">
                    Illustrative scenario estimate based on the current model.
                    Actual financing depends on lender assessment, eligibility,
                    and verified business information.
                  </p>
                </div>

                <div class="flex items-center gap-2 border-t border-brand-300/10 bg-black/[0.08] px-4 py-3 sm:px-5">
                  <ShieldCheck :size="14" class="shrink-0 text-brand-300/70" />

                  <p class="text-[10px] leading-4 text-slate-400">
                    This is not a loan offer, approval, or guarantee.
                  </p>
                </div>
              </div>
            </div>

            <!-- Sticky footer -->
            <footer
              class="relative shrink-0 border-t border-white/[0.07] bg-[#071321] px-5 py-4 sm:px-7"
            >
              <button
                type="button"
                class="group flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand-400 px-5 py-3 text-sm font-bold text-[#17140e] shadow-sm transition hover:bg-brand-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#071321]"
                @click="closePanel"
              >
                Finish reviewing plan

                <ArrowRight
                  :size="17"
                  class="transition-transform duration-200 group-hover:translate-x-1"
                />
              </button>

              <p class="mt-3 text-center text-[10px] text-slate-500">
                Review actions with your business and finance team.
              </p>
            </footer>
          </aside>
        </Transition>
      </div>
    </Transition>
  </Teleport>
</template>
