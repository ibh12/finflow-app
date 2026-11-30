
<script setup lang="ts">
import { computed } from 'vue'
import { ArrowRight, Building2, ChartNoAxesCombined, Leaf } from '@lucide/vue'

import greenNetworkImage from '../assets/577938564717191292.jpeg'
import growthImage from '../assets/921478773778565381.jpeg'
import sustainabilityImage from '../assets/SEO Helps Green Businesses Compete in a Crowded Market.jpeg'

const props = defineProps<{
  isAdmin: boolean
}>()
const emit = defineEmits<{
  openDesk: []
  openDemoForm: []
}>()

const audiences = [
  {
    label: 'African small businesses',
    title: 'Cut waste. Build responsibly.',
    description:
      'Track fuel, food loss, packaging and production offcuts, then explore cleaner equipment.',
    action: 'Check business readiness',
    image: sustainabilityImage,
    alt: 'Green business growth',
    icon: Leaf,
    accent: 'text-brand-300',
    event: 'demo',
  },
  {
    label: 'Lenders and investors',
    title: 'Find SDG 12 opportunity beyond the balance sheet.',
    description:
      'Compare financial access with resource-efficiency potential to discover overlooked opportunities.',
    action: 'Explore the platform',
    image: growthImage,
    alt: 'Sustainable financial growth',
    icon: ChartNoAxesCombined,
    accent: 'text-sky-300',
    event: 'desk',
  },
  {
    label: 'Operations teams',
    title: 'Put capital behind sustainable growth.',
    description:
      'Review business evidence, readiness signals and potential green-credit pathways.',
    action: 'Open operations desk',
    image: greenNetworkImage,
    alt: 'Connected green technology',
    icon: Building2,
    accent: 'text-violet-300',
    event: 'desk',
  },
] as const
const visibleAudiences = computed(() =>
  props.isAdmin ? audiences : audiences.filter((audience) => audience.event === 'demo'),
)
const cardAnimations = ['fade-up', 'zoom-in-up', 'fade-left']

function openAudience(event: 'demo' | 'desk') {
  if (event === 'demo') {
    emit('openDemoForm')
  } else {
    emit('openDesk')
  }
}
</script>

<template>
  <section
    id="who-it-is-for"
    class="relative mx-auto max-w-7xl space-y-8 px-6"
  >
    <!-- Section heading -->
    <div class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div class="max-w-2xl">
        <p
          class="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-brand-300"
        >
          <span class="h-px w-6 bg-brand-400/70"></span>
          Who it is for
        </p>

        <h2 class="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
          One platform.<br class="sm:hidden" />
          <span class="text-slate-400">{{ isAdmin ? 'Three ways forward.' : 'SDG 12 action pathways.' }}</span>
        </h2>

        <p class="mt-3 max-w-xl text-sm leading-6 text-slate-400">
          FinFlow serves African businesses with SDG 12 action—waste prevention,
          resource efficiency and cleaner production—with finance as a practical enabler.
        </p>
      </div>

      <div class="hidden items-center gap-2 pb-1 text-xs text-slate-500 sm:flex">
        <span class="h-1.5 w-1.5 rounded-full bg-brand-400"></span>
        Built for connected impact
      </div>
    </div>

    <!-- Audience cards -->
    <div class="grid grid-cols-1 gap-5 md:grid-cols-3">
      <article
        v-for="(audience, index) in visibleAudiences"
        :key="audience.label"
        :data-aos="cardAnimations[index % cardAnimations.length]"
        :data-aos-delay="index * 100"
        class="group relative isolate flex min-h-[390px] flex-col overflow-hidden rounded-2xl border border-white/[0.09] bg-slate-900 shadow-lg shadow-black/20 transition duration-500 hover:-translate-y-1 hover:border-white/20 hover:shadow-2xl hover:shadow-black/30"
      >
        <!-- Image -->
        <img
          :src="audience.image"
          :alt="audience.alt"
          loading="lazy"
          class="absolute inset-0 -z-30 h-full w-full object-cover transition duration-700 ease-out group-hover:scale-[1.06]"
        />

        <div class="absolute inset-0 -z-10 bg-slate-950/65"></div>

        <!-- Top metadata -->
        <div class="flex items-center justify-between p-5 sm:p-6">
          <span
            class="rounded-full border border-white/15 bg-slate-950/75 px-3 py-1.5 text-[11px] font-medium text-slate-100"
          >
            {{ audience.label }}
          </span>

          <span
            class="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-slate-950/75"
            :class="audience.accent"
          >
            <component :is="audience.icon" :size="18" />
          </span>
        </div>

        <!-- Card content -->
        <div class="mt-auto p-5 pt-16 sm:p-6 sm:pt-20">
          <div class="mb-3 flex items-center gap-2">
            <span class="text-[10px] font-semibold uppercase tracking-[0.18em] text-white/50">
              0{{ index + 1 }}
            </span>
            <span class="h-px w-8 bg-white/20"></span>
          </div>

          <h3 class="max-w-xs text-2xl font-semibold leading-tight tracking-tight text-white">
            {{ audience.title }}
          </h3>

          <p class="mt-3 min-h-[60px] max-w-sm text-sm leading-6 text-slate-300">
            {{ audience.description }}
          </p>

          <!-- CTA -->
          <button
            type="button"
            class="mt-6 flex w-full items-center justify-between rounded-xl border border-white/15 bg-slate-950/75 px-4 py-3.5 text-left text-sm font-medium text-white transition duration-300 hover:border-brand-300/30 hover:bg-brand-300/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-300 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
            @click="openAudience(audience.event)"
          >
            <span>{{ audience.action }}</span>

            <span
              class="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 transition duration-300 group-hover:bg-brand-300/15"
            >
              <ArrowRight
                :size="16"
                class="transition-transform duration-300 group-hover:translate-x-0.5"
              />
            </span>
          </button>
        </div>
      </article>
    </div>
  </section>
</template>
