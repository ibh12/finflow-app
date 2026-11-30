
<script setup lang="ts">
import { ArrowUpRight, Play, ShieldCheck, Leaf, Landmark, Sparkles } from '@lucide/vue'
import heroVideo from '../assets/From Klickpin.com- Explore Fresh family dinner ideas for your next Pinterest save with simple details that elevate the final look-pin-id-888968413.mp4'

const emit = defineEmits<{
  openDesk: []
  openDemoForm: []
}>()
defineProps<{
  isAdmin: boolean
}>()
</script>

<template>
  <section
    class="relative isolate min-h-[calc(100svh-64px)] overflow-hidden bg-[#06111c] text-white"
  >
    <!-- Background video -->
    <video
      class="absolute inset-0 h-full w-full object-cover object-center"
      :src="heroVideo"
      autoplay
      muted
      loop
      playsinline
      preload="metadata"
      aria-hidden="true"
    />

    <div class="absolute inset-0 bg-[#06111c]/75" />

    <div
      class="relative z-10 mx-auto grid min-h-[calc(100svh-64px)] max-w-8xl grid-cols-1 items-center gap-12 px-5 py-16 sm:px-8 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16 lg:px-12 lg:py-20"
    >
      <!-- Main content -->
      <div class="max-w-5xl">
        <div
          class="inline-flex items-center gap-2.5 rounded-full border border-brand-300/20 bg-[#0b1725] px-4 py-2 text-xs font-semibold tracking-wide text-brand-200 sm:text-sm"
        >
          <span class="size-2 rounded-full bg-brand-400" />

          RESPONSIBLE CONSUMPTION · RESPONSIBLE PRODUCTION · SDG 12
        </div>

        <h1
          class="mt-7 max-w-4xl text-4xl font-semibold leading-[1.08] tracking-[-0.04em] sm:text-6xl lg:text-7xl xl:text-[5.25rem]"
        >
          Make every
          <span class="block text-white/90">resource count.</span>
          <span class="block text-brand-300">
            Produce responsibly.
          </span>
        </h1>

        <p
          class="mt-7 max-w-2xl text-base leading-7 text-slate-300 sm:text-lg sm:leading-8"
        >
          FinFlow helps African small businesses measure waste, reduce resource
          use and adopt cleaner production. Practical finance pathways support
          that transition, while progress stays rooted in SDG 12.
        </p>

        <!-- Actions -->
        <div class="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
          <button
            v-if="isAdmin"
            type="button"
            class="group inline-flex min-h-14 items-center justify-center gap-3 rounded-xl bg-brand-400 px-6 py-3.5 text-sm font-bold text-[#17140e] shadow-sm transition duration-200 hover:bg-brand-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#06111c]"
            @click="emit('openDemoForm')"
          >
            Apply for green capital
            <ArrowUpRight
              :size="18"
              class="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            />
          </button>

          <button
            type="button"
            class="group inline-flex min-h-14 items-center justify-center gap-3 rounded-xl border border-white/15 bg-[#0b1725] px-6 py-3.5 text-sm font-semibold text-white transition duration-200 hover:border-white/25 hover:bg-[#111f2d] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
            @click="emit('openDesk')"
          >
            <span
              class="grid size-7 place-items-center rounded-full border border-white/20 bg-white/[0.06]"
            >
              <Play :size="12" fill="currentColor" />
            </span>
            Explore operations desk
          </button>
        </div>

        <!-- Trust / purpose line -->
        <div
          class="mt-10 flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-white/10 pt-6 text-xs font-medium text-slate-400 sm:text-sm"
        >
          <span class="inline-flex items-center gap-2">
            <ShieldCheck :size="16" class="text-brand-300" />
            Transparent readiness signals
          </span>

          <span class="hidden size-1 rounded-full bg-slate-600 sm:block" />

          <span class="inline-flex items-center gap-2">
            <Leaf :size="16" class="text-brand-300" />
            Circular economy insights
          </span>
        </div>
      </div>

      <!-- Visual insight panel -->
      <div class="relative mx-auto w-full max-w-md lg:ml-auto lg:mr-0">
        <div
          class="relative overflow-hidden rounded-2xl border border-white/10 bg-[#0b1725] p-5 shadow-lg shadow-black/20 sm:p-7"
        >
          <div class="flex items-start justify-between gap-4">
            <div>
              <p class="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
                FinFlow intelligence
              </p>
              <h2 class="mt-2 text-xl font-semibold tracking-tight text-white sm:text-2xl">
                A broader view of readiness
              </h2>
            </div>

            <span
              class="grid size-11 shrink-0 place-items-center rounded-xl border border-brand-300/20 bg-brand-300/10 text-brand-200"
            >
              <Sparkles :size="20" />
            </span>
          </div>

          <p class="mt-3 text-sm leading-6 text-slate-400">
            Look beyond a single score. Explore the signals that can support
            more informed business decisions.
          </p>

          <!-- Signal rows -->
          <div class="mt-7 space-y-3">
            <div
              class="group flex items-center gap-4 rounded-xl border border-white/[0.07] bg-white/[0.025] p-4 transition hover:border-brand-300/20 hover:bg-brand-300/[0.04]"
              data-aos="fade-right"
              data-aos-delay="100"
            >
              <span
                class="grid size-11 shrink-0 place-items-center rounded-xl border border-brand-300/20 bg-brand-300/10 text-brand-200"
              >
                <Landmark :size="20" />
              </span>

              <div class="min-w-0 flex-1">
                <p class="text-sm font-semibold text-white">
                  Financial access
                </p>
                <p class="mt-1 text-xs leading-5 text-slate-400">
                  Inclusion and readiness indicators
                </p>
              </div>

              <ArrowUpRight
                :size="17"
                class="shrink-0 text-slate-500 transition group-hover:text-brand-200"
              />
            </div>

            <div
              class="group flex items-center gap-4 rounded-2xl border border-white/[0.07] bg-white/[0.035] p-4 transition hover:border-brand-300/20 hover:bg-brand-300/[0.04]"
              data-aos="zoom-in-up"
              data-aos-delay="200"
            >
              <span
                class="grid size-11 shrink-0 place-items-center rounded-xl border border-brand-300/20 bg-brand-300/10 text-brand-200"
              >
                <Leaf :size="20" />
              </span>

              <div class="min-w-0 flex-1">
                <p class="text-sm font-semibold text-white">
                  Resource efficiency
                </p>
                <p class="mt-1 text-xs leading-5 text-slate-400">
                  Energy, waste and circularity signals
                </p>
              </div>

              <ArrowUpRight
                :size="17"
                class="shrink-0 text-slate-500 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-brand-200"
              />
            </div>

            <div
              class="group flex items-center gap-4 rounded-xl border border-white/[0.07] bg-white/[0.025] p-4 transition hover:border-brand-300/20 hover:bg-brand-300/[0.04]"
              data-aos="fade-left"
              data-aos-delay="300"
            >
              <span
                class="grid size-11 shrink-0 place-items-center rounded-xl border border-brand-300/20 bg-brand-300/10 text-brand-200"
              >
                <ShieldCheck :size="20" />
              </span>

              <div class="min-w-0 flex-1">
                <p class="text-sm font-semibold text-white">
                  Responsible decisions
                </p>
                <p class="mt-1 text-xs leading-5 text-slate-400">
                  Understand context, gaps and opportunities
                </p>
              </div>

              <ArrowUpRight
                :size="17"
                class="shrink-0 text-slate-500 transition group-hover:text-brand-200"
              />
            </div>
          </div>

          <!-- Bottom panel -->
          <div
            class="mt-5 flex items-center justify-between gap-4 rounded-xl border border-brand-300/15 bg-brand-300/[0.06] p-4"
          >
            <div>
              <p class="text-xs font-semibold text-brand-200">
                Built around SDG 12
              </p>
              <p class="mt-1 text-xs leading-5 text-slate-400">
                Responsible production and consumption
              </p>
            </div>

            <span
              class="grid size-10 shrink-0 place-items-center rounded-xl border border-brand-300/20 bg-brand-300/10 text-brand-200"
            >
              <Leaf :size="19" />
            </span>
          </div>
        </div>

        <!-- Floating accent -->
        <div
          class="absolute -right-3 -top-4 hidden items-center gap-2 rounded-full border border-white/15 bg-[#0b1928] px-3 py-2 text-xs font-medium text-slate-200 sm:flex"
        >
          <span class="size-1.5 rounded-full bg-brand-400" />
          Inclusion meets sustainability
        </div>
      </div>
    </div>
  </section>
</template>
