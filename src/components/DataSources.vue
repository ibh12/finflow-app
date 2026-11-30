
<script setup lang="ts">
import { Database, Landmark, ExternalLink, ArrowUpRight } from '@lucide/vue'

const sources = [
  {
    name: 'Global Findex',
    category: 'Financial inclusion',
    description:
      'Financial inclusion indicators, account access and digital payment use.',
    url: 'https://www.worldbank.org/en/publication/globalfindex',
    icon: Landmark,
    accent: 'text-sky-300',
    number: '01',
  },
  {
    name: 'IMF Data',
    category: 'Economic context',
    description:
      'Macroeconomic, financial and country-level datasets for model context.',
    url: 'https://data.imf.org/',
    icon: Database,
    accent: 'text-brand-300',
    number: '02',
  },
  {
    name: 'Kaggle Finance',
    category: 'Exploratory datasets',
    description:
      'Explore finance datasets for lending, inclusion and risk experimentation.',
    url: 'https://www.kaggle.com/datasets?tags=11108-Finance',
    icon: Database,
    accent: 'text-violet-300',
    number: '03',
  },
]
</script>

<template>
  <section
    id="data-sources"
    class="relative mx-auto max-w-7xl space-y-8 px-6"
  >
    <!-- Heading -->
    <div class="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
      <div class="max-w-2xl">
        <p
          class="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-sky-300"
        >
          <span class="h-px w-6 bg-sky-400/70"></span>
          Research & data
        </p>

        <h2 class="mt-3 text-3xl font-semibold leading-tight tracking-tight text-white sm:text-4xl">
          Research the drivers behind
          <span class="text-slate-400">access and sustainability.</span>
        </h2>

        <p class="mt-3 max-w-xl text-sm leading-6 text-slate-400">
          Explore trusted institutions and open data communities to investigate
          financial inclusion, economic context and sustainability.
        </p>
      </div>

      <span
        class="inline-flex w-fit items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-2 text-xs text-slate-400"
      >
        <Database :size="14" class="text-sky-300" />
        Suggested data starting points
      </span>
    </div>

    <!-- Source cards -->
    <div class="grid grid-cols-1 gap-4 md:grid-cols-3">
      <a
        v-for="(source, index) in sources"
        :key="source.name"
        :data-aos="['fade-right', 'zoom-in-up', 'fade-left'][index]"
        :data-aos-delay="index * 100"
        :href="source.url"
        target="_blank"
        rel="noopener noreferrer"
        class="group relative flex min-h-[245px] flex-col overflow-hidden rounded-2xl border border-white/[0.09] bg-slate-900/70 p-5 transition duration-300 hover:-translate-y-1 hover:border-white/20 hover:bg-slate-900 sm:p-6"
      >
        <div class="relative flex items-start justify-between">
          <div
            class="grid h-11 w-11 place-items-center rounded-xl border border-white/10 bg-slate-950/70"
            :class="source.accent"
          >
            <component :is="source.icon" :size="19" />
          </div>

          <span
            class="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-slate-500 transition group-hover:border-sky-300/20 group-hover:bg-sky-300/10 group-hover:text-sky-200"
          >
            <ArrowUpRight :size="16" />
          </span>
        </div>

        <div class="relative mt-6">
          <div class="flex items-center gap-2">
            <span class="text-[10px] font-semibold tracking-[0.16em] text-slate-600">
              {{ source.number }}
            </span>
            <span class="h-px w-5 bg-slate-700"></span>
            <span class="text-[11px] font-medium text-slate-500">
              {{ source.category }}
            </span>
          </div>

          <h3 class="mt-3 text-xl font-semibold tracking-tight text-white">
            {{ source.name }}
          </h3>

          <p class="mt-2 text-sm leading-6 text-slate-400">
            {{ source.description }}
          </p>
        </div>

        <div
          class="relative mt-auto flex items-center gap-2 pt-5 text-xs font-medium text-slate-500 transition group-hover:text-sky-200"
        >
          Visit data source
          <ExternalLink :size="13" />
        </div>
      </a>
    </div>

    <!-- Research note -->
    <div
      class="flex items-start gap-3 rounded-xl border border-white/[0.07] bg-white/[0.025] px-4 py-3.5"
    >
      <Database :size="16" class="mt-0.5 shrink-0 text-slate-500" />

      <p class="text-xs leading-5 text-slate-500">
        These links are suggested research resources. Verify dataset coverage,
        licensing, publication dates and methodology before using data in a
        financial model.
      </p>
    </div>
  </section>
</template>
