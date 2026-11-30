
<script setup lang="ts">
import {
  ClipboardList,
  Gauge,
  ShieldCheck,
  TrendingUp,
  ArrowRight,
} from '@lucide/vue'

const steps = [
  {
    number: '01',
    title: 'Register',
    text: 'Capture finance access, power, fuel and operating data.',
    detail: 'Business profile',
    icon: ClipboardList,
    accent: 'emerald',
  },
  {
    number: '02',
    title: 'Measure',
    text: 'Identify resource efficiency and sustainable potential.',
    detail: 'Efficiency signals',
    icon: ShieldCheck,
    accent: 'sky',
  },
  {
    number: '03',
    title: 'Predict',
    text: 'Estimate inclusion, readiness and green credit impact.',
    detail: 'Readiness insights',
    icon: Gauge,
    accent: 'violet',
  },
  {
    number: '04',
    title: 'Match',
    text: 'Direct capital toward responsible, resource-efficient growth.',
    detail: 'Capital pathways',
    icon: TrendingUp,
    accent: 'amber',
  },
]

function accentClass(accent: string) {
  const classes: Record<string, string> = {
    emerald: 'text-brand-300 bg-brand-300/10 border-brand-300/20',
    sky: 'text-sky-300 bg-sky-300/10 border-sky-300/20',
    violet: 'text-violet-300 bg-violet-300/10 border-violet-300/20',
    amber: 'text-amber-300 bg-amber-300/10 border-amber-300/20',
  }

  return classes[accent] ?? 'text-slate-300 bg-slate-300/10 border-slate-300/20'
}
</script>

<template>
  <section
    id="how-it-works"
    class="mx-auto max-w-7xl space-y-8 px-6"
  >
    <!-- Heading -->
    <div class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p
          class="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-brand-300"
        >
          <span class="h-px w-6 bg-brand-400/70"></span>
          How it works
        </p>

        <h2 class="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
          From financial data
          <span class="text-slate-400">to sustainable capital.</span>
        </h2>

        <p class="mt-3 max-w-xl text-sm leading-6 text-slate-400">
          A practical workflow that turns business information into clearer
          readiness signals and responsible financing pathways.
        </p>
      </div>

      <span
        class="inline-flex w-fit items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-2 text-xs text-slate-400"
      >
        <span class="h-1.5 w-1.5 rounded-full bg-brand-400"></span>
        Four-stage process
      </span>
    </div>

    <!-- Steps -->
    <div class="relative">
      <!-- Connecting line on desktop -->
      <div
        aria-hidden="true"
        class="absolute left-[12.5%] right-[12.5%] top-10 hidden h-px bg-brand-400/25 lg:block"
      ></div>

      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <article
          v-for="(step, index) in steps"
          :key="step.number"
          :data-aos="['fade-up', 'fade-right', 'zoom-in-up', 'fade-left'][index]"
          :data-aos-delay="index * 100"
          class="group relative flex min-h-[300px] flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0b1928] p-5 shadow-lg shadow-black/20 transition duration-300 hover:-translate-y-1 hover:border-white/15 hover:shadow-xl sm:p-6"
        >
          <!-- Top row -->
          <div class="relative flex items-center justify-between">
            <span class="text-xs font-semibold tracking-[0.15em] text-slate-500">
              STEP {{ step.number }}
            </span>

            <div
              class="grid h-12 w-12 place-items-center rounded-xl border transition duration-300 group-hover:scale-105"
              :class="accentClass(step.accent)"
            >
              <component :is="step.icon" :size="20" />
            </div>
          </div>

          <!-- Step marker -->
          <div class="relative mt-7 flex items-center gap-2">
            <span
              class="grid h-5 w-5 place-items-center rounded-full border border-white/10 bg-slate-950 text-[10px] font-semibold text-slate-400"
            >
              {{ index + 1 }}
            </span>

            <span class="h-px w-8 bg-slate-700"></span>

            <span class="text-[10px] font-medium uppercase tracking-[0.15em] text-slate-500">
              {{ step.detail }}
            </span>
          </div>

          <!-- Content -->
          <h3 class="mt-4 text-2xl font-semibold tracking-tight text-white">
            {{ step.title }}
          </h3>

          <p class="mt-3 text-sm leading-6 text-slate-400">
            {{ step.text }}
          </p>

          <!-- Bottom -->
          <div class="mt-auto flex items-center justify-between border-t border-white/[0.07] pt-5">
            <span class="text-xs text-slate-500">
              Stage {{ index + 1 }} of 4
            </span>

            <span
              class="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-slate-950/60 text-slate-500 transition group-hover:border-brand-300/20 group-hover:text-brand-300"
            >
              <ArrowRight :size="15" />
            </span>
          </div>
        </article>
      </div>
    </div>

    <!-- Closing statement -->
    <div
      class="flex flex-col gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.025] px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
    >
      <p class="max-w-2xl text-sm leading-6 text-slate-400">
        Each stage adds context, helping teams move from basic business data
        toward more informed and measurable financing decisions.
      </p>

      <span class="inline-flex shrink-0 items-center gap-2 text-xs font-medium text-brand-300">
        Data → Insight → Action
      </span>
    </div>
  </section>
</template>
