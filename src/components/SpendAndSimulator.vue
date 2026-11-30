
<script setup lang="ts">
import { ref, computed, onMounted, watch, onBeforeUnmount } from 'vue'
import {
  Chart,
  LineController,
  LineElement,
  PointElement,
  LinearScale,
  CategoryScale,
  Tooltip,
  Filler,
} from 'chart.js'
import ReadinessOrb3D from './ReadinessOrb3D.vue'

Chart.register(
  LineController,
  LineElement,
  PointElement,
  LinearScale,
  CategoryScale,
  Tooltip,
  Filler,
)

const props = defineProps<{
  wasteReduction: number
  energyInvestment: number
  projectedReadiness: number
  estimatedSavingsUsd: number
}>()

const emit = defineEmits<{
  'update:wasteReduction': [value: number]
  'update:energyInvestment': [value: number]
}>()

const canvasRef = ref<HTMLCanvasElement | null>(null)

let chartInstance: Chart | null = null
let resizeObserver: ResizeObserver | null = null

function clamp(value: number, min = 0, max = 100) {
  return Math.min(max, Math.max(min, value))
}

function getSeries() {
  const target = clamp(props.projectedReadiness)
  const base = Math.max(35, target - 3.3)

  return [
    base,
    base + 1.2,
    base + 2.4,
    base + 3.3,
    target,
  ].map((value) => Number(clamp(value).toFixed(1)))
}

function getTier(readiness: number) {
  if (readiness >= 85) return 'Platinum'
  if (readiness >= 75) return 'Gold'
  if (readiness >= 55) return 'Silver'
  return 'Bronze'
}

const projectedTier = computed(() => getTier(props.projectedReadiness))

const capexUsd = (wasteReduction: number, energyInvestment: number) =>
  wasteReduction * 7200 + energyInvestment * 4200

const paybackPeriod = computed(() => {
  if (props.estimatedSavingsUsd <= 0) return null

  return (
    capexUsd(props.wasteReduction, props.energyInvestment) /
    props.estimatedSavingsUsd
  )
})

const tierClass = computed(() => {
  const styles: Record<string, string> = {
    Platinum: 'border-violet-300/20 bg-violet-400/10 text-violet-200',
    Gold: 'border-brand-300/20 bg-brand-400/10 text-brand-200',
    Silver: 'border-sky-300/20 bg-sky-400/10 text-sky-200',
    Bronze: 'border-amber-300/20 bg-amber-400/10 text-amber-200',
  }

  return styles[projectedTier.value] ?? styles.Bronze
})

const valueLabelsPlugin = {
  id: 'valueLabels',

  afterDatasetsDraw(chart: Chart) {
    const meta = chart.getDatasetMeta(0)
    const ctx = chart.ctx

    ctx.save()
    ctx.font = '600 10px sans-serif'
    ctx.textAlign = 'center'
    ctx.fillStyle = '#a7f3d0'

    meta.data.forEach((point, index) => {
      const value = getSeries()[index]

      if (typeof value === 'number') {
        ctx.fillText(`${value.toFixed(1)}%`, point.x, point.y - 10)
      }
    })

    const yScale = chart.scales.y
    const chartArea = chart.chartArea

    if (yScale && chartArea) {
      ctx.textAlign = 'right'
      ctx.font = '600 9px sans-serif'

      ctx.fillStyle = '#fbbf24'
      ctx.fillText(
        '85% Platinum',
        chartArea.right - 4,
        yScale.getPixelForValue(85) - 5,
      )

      ctx.fillStyle = '#34d399'
      ctx.fillText(
        '75% Gold',
        chartArea.right - 4,
        yScale.getPixelForValue(75) - 5,
      )
    }

    ctx.restore()
  },
}

function createChart() {
  const canvas = canvasRef.value
  if (!canvas) return

  const ctx = canvas.getContext('2d')
  const gradient = ctx?.createLinearGradient(0, 0, 0, 240)

  if (gradient) {
    gradient.addColorStop(0, 'rgba(52, 211, 153, 0.22)')
    gradient.addColorStop(1, 'rgba(52, 211, 153, 0.00)')
  }

  chartInstance = new Chart(canvas, {
    type: 'line',

    // Register the custom drawing plugin for this chart.
    plugins: [valueLabelsPlugin],

    data: {
      labels: ['Q1', 'Q2', 'Q3', 'Q4', 'Target'],
      datasets: [
        {
          label: 'Projected readiness',
          data: getSeries(),
          borderColor: '#34d399',
          backgroundColor: gradient ?? 'rgba(52, 211, 153, 0.12)',
          fill: true,
          tension: 0.38,
          borderWidth: 2.5,
          pointRadius: [3, 3, 3, 3, 5],
          pointHoverRadius: 6,
          pointBackgroundColor: '#34d399',
          pointBorderColor: '#052e2b',
          pointBorderWidth: 2,
        },
        {
          label: 'Platinum threshold',
          data: [85, 85, 85, 85, 85],
          borderColor: 'rgba(251, 191, 36, 0.55)',
          borderDash: [5, 5],
          borderWidth: 1.2,
          pointRadius: 0,
          fill: false,
        },
        {
          label: 'Gold threshold',
          data: [75, 75, 75, 75, 75],
          borderColor: 'rgba(52, 211, 153, 0.45)',
          borderDash: [5, 5],
          borderWidth: 1.2,
          pointRadius: 0,
          fill: false,
        },
      ],
    },

    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: {
        duration: 450,
      },
      interaction: {
        intersect: false,
        mode: 'index',
      },
      plugins: {
        legend: {
          display: false,
        },
        tooltip: {
          backgroundColor: '#020617',
          borderColor: 'rgba(148, 163, 184, 0.18)',
          borderWidth: 1,
          titleColor: '#e2e8f0',
          bodyColor: '#a7f3d0',
          padding: 10,
          displayColors: false,
          callbacks: {
            label: (context) => `${context.dataset.label}: ${context.parsed.y}%`,
          },
        },
      },
      scales: {
        y: {
          min: 0,
          max: 100,
          border: {
            display: false,
          },
          ticks: {
            color: '#64748b',
            stepSize: 25,
            font: {
              size: 10,
            },
            callback: (value) => `${value}%`,
          },
          grid: {
            color: 'rgba(148, 163, 184, 0.09)',
          },
        },
        x: {
          border: {
            display: false,
          },
          ticks: {
            color: '#64748b',
            font: {
              size: 10,
            },
          },
          grid: {
            display: false,
          },
        },
      },
    },
  })
}

function updateChart() {
  if (!chartInstance) return

  const readinessDataset = chartInstance.data.datasets[0]
  if (readinessDataset) {
    readinessDataset.data = getSeries()
  }

  chartInstance.update()
}

function setWasteReduction(value: number) {
  emit('update:wasteReduction', value)
}

function setEnergyInvestment(value: number) {
  emit('update:energyInvestment', value)
}

function resetSimulator() {
  setWasteReduction(15)
  setEnergyInvestment(20)
}

function setPlatinumTarget() {
  setWasteReduction(40)
  setEnergyInvestment(40)
}

onMounted(() => {
  createChart()

  const canvasParent = canvasRef.value?.parentElement
  if (canvasParent) {
    resizeObserver = new ResizeObserver(() => {
      chartInstance?.resize()
    })

    resizeObserver.observe(canvasParent)
  }
})

watch(
  () => props.projectedReadiness,
  updateChart,
)

onBeforeUnmount(() => {
  resizeObserver?.disconnect()
  chartInstance?.destroy()
  chartInstance = null
})
</script>

<template>
  <section class="grid grid-cols-1 gap-5 xl:grid-cols-3">
    <!-- Action simulator -->
    <article
      class="relative isolate flex flex-col overflow-hidden rounded-2xl border border-white/[0.07] bg-slate-950/80 p-5 shadow-[0_18px_50px_rgba(2,8,23,0.25)] sm:p-6"
    >
      <div class="flex items-start justify-between gap-3">
        <div>
          <p class="text-[10px] font-semibold uppercase tracking-[0.16em] text-brand-300">
            Scenario lab
          </p>
          <h2 class="mt-1 text-lg font-semibold tracking-tight text-white">
            Action Simulator
          </h2>
          <p class="mt-1 text-xs leading-relaxed text-slate-400">
            Adjust operational levers to explore potential SDG 12 impact.
          </p>
        </div>

        <span class="grid size-10 shrink-0 place-items-center rounded-xl border border-brand-300/15 bg-brand-400/[0.07] text-brand-200">
          <svg viewBox="0 0 24 24" fill="none" class="size-5" aria-hidden="true">
            <path d="M4 7h16M7 4v6m10-6v6M4 17h16m-13-3v6m10-6v6" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" />
          </svg>
        </span>
      </div>

      <div class="mt-5 flex flex-wrap gap-2">
        <button
          type="button"
          class="rounded-lg border border-white/[0.08] bg-slate-900 px-3 py-1.5 text-[11px] font-medium text-slate-300 transition hover:border-white/15 hover:bg-slate-800"
          @click="resetSimulator"
        >
          Reset
        </button>

        <button
          type="button"
          class="rounded-lg border border-violet-300/20 bg-violet-400/[0.08] px-3 py-1.5 text-[11px] font-semibold text-violet-200 transition hover:bg-violet-400/[0.14]"
          @click="setPlatinumTarget"
        >
          Platinum scenario
        </button>
      </div>

      <!-- Controls -->
      <div class="mt-6 space-y-6">
        <div>
          <div class="flex items-center justify-between gap-3">
            <label for="waste-slider" class="text-xs font-medium text-slate-300">
              Material waste reduction
            </label>
            <span class="text-sm font-semibold tabular-nums text-brand-300">
              {{ wasteReduction }}%
            </span>
          </div>

          <input
            id="waste-slider"
            type="range"
            min="0"
            max="50"
            step="1"
            :value="wasteReduction"
            class="mt-3 w-full cursor-pointer accent-brand-400"
            @input="setWasteReduction(Number(($event.target as HTMLInputElement).value))"
          />

          <div class="mt-1.5 flex justify-between text-[10px] text-slate-600">
            <span>0%</span>
            <span>25%</span>
            <span>50%</span>
          </div>
        </div>

        <div>
          <div class="flex items-center justify-between gap-3">
            <label for="energy-slider" class="text-xs font-medium text-slate-300">
              Energy efficiency investment
            </label>
            <span class="text-sm font-semibold tabular-nums text-sky-300">
              {{ energyInvestment }}%
            </span>
          </div>

          <input
            id="energy-slider"
            type="range"
            min="0"
            max="50"
            step="1"
            :value="energyInvestment"
            class="mt-3 w-full cursor-pointer accent-sky-400"
            @input="setEnergyInvestment(Number(($event.target as HTMLInputElement).value))"
          />

          <div class="mt-1.5 flex justify-between text-[10px] text-slate-600">
            <span>0%</span>
            <span>25%</span>
            <span>50%</span>
          </div>
        </div>
      </div>

      <!-- Estimates -->
      <div class="mt-6 grid grid-cols-2 gap-2.5">
        <div class="rounded-xl border border-brand-300/10 bg-brand-400/[0.035] p-3">
          <p class="text-[10px] text-slate-500">Annual savings</p>
          <p class="mt-1.5 text-base font-semibold tabular-nums text-brand-300">
            ${{ estimatedSavingsUsd.toLocaleString() }}
          </p>
        </div>

        <div class="rounded-xl border border-sky-300/10 bg-sky-400/[0.035] p-3">
          <p class="text-[10px] text-slate-500">Estimated CapEx</p>
          <p class="mt-1.5 text-base font-semibold tabular-nums text-sky-300">
            ${{ capexUsd(wasteReduction, energyInvestment).toLocaleString() }}
          </p>
        </div>

        <div class="rounded-xl border border-white/[0.06] bg-slate-900/70 p-3">
          <p class="text-[10px] text-slate-500">Payback period</p>
          <p class="mt-1.5 text-base font-semibold tabular-nums text-white">
            {{ paybackPeriod !== null ? `${paybackPeriod.toFixed(1)} yrs` : '—' }}
          </p>
        </div>

        <div class="rounded-xl border border-amber-300/10 bg-amber-400/[0.035] p-3">
          <p class="text-[10px] text-slate-500">Illustrative rate discount</p>
          <p class="mt-1.5 text-base font-semibold tabular-nums text-amber-300">
            −45 bps
          </p>
        </div>
      </div>

      <p class="mt-4 text-[10px] leading-relaxed text-slate-500">
        Estimates are illustrative scenario outputs, not a financing offer or guarantee.
      </p>
    </article>

    <!-- Readiness orb -->
    <ReadinessOrb3D
      :projected-readiness="projectedReadiness"
      :sdg12-tier="projectedTier"
    />

    <!-- Readiness chart -->
    <article
      class="relative isolate flex min-h-[24rem] flex-col overflow-hidden rounded-2xl border border-white/[0.07] bg-slate-950/80 p-5 shadow-[0_18px_50px_rgba(2,8,23,0.25)] sm:p-6"
    >
      <div class="flex items-start justify-between gap-3">
        <div>
          <p class="text-[10px] font-semibold uppercase tracking-[0.16em] text-sky-300">
            Projection
          </p>
          <h2 class="mt-1 text-lg font-semibold tracking-tight text-white">
            Readiness Progression
          </h2>
          <p class="mt-1 text-xs leading-relaxed text-slate-400">
            Projected trajectory toward your target tier.
          </p>
        </div>

        <span
          class="shrink-0 rounded-full border px-2.5 py-1 text-[10px] font-semibold"
          :class="tierClass"
        >
          {{ projectedTier }}
        </span>
      </div>

      <div class="mt-5 flex items-center gap-4">
        <div>
          <p class="text-2xl font-semibold tracking-tight text-white">
            {{ clamp(projectedReadiness).toFixed(1) }}%
          </p>
          <p class="mt-1 text-[10px] text-slate-500">
            Projected readiness
          </p>
        </div>

        <div class="h-8 w-px bg-white/[0.08]" />

        <div>
          <p class="text-sm font-semibold text-brand-300">
            75%
          </p>
          <p class="mt-1 text-[10px] text-slate-500">
            Gold threshold
          </p>
        </div>
      </div>

      <div class="mt-4 min-h-0 flex-1">
        <div class="relative h-52 w-full">
          <canvas ref="canvasRef" />
        </div>
      </div>

      <div class="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-white/[0.06] pt-3">
        <div class="flex items-center gap-2 text-[10px] text-slate-400">
          <span class="h-0.5 w-4 rounded-full bg-brand-400" />
          Readiness
        </div>

        <div class="flex items-center gap-2 text-[10px] text-slate-400">
          <span class="h-0.5 w-4 border-t border-dashed border-amber-300" />
          Platinum · 85%
        </div>

        <div class="flex items-center gap-2 text-[10px] text-slate-400">
          <span class="h-0.5 w-4 border-t border-dashed border-brand-300" />
          Gold · 75%
        </div>
      </div>
    </article>
  </section>
</template>
