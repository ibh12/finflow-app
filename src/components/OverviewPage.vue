
<script setup lang="ts">
import { onMounted } from 'vue'
import AOS from 'aos'
import 'aos/dist/aos.css'

import OverviewHero from './OverviewHero.vue'
import GlobalContext from './GlobalContext.vue'
import HowItWorks from './HowItWorks.vue'
import AudienceCards from './AudienceCards.vue'
import TeamStatus from './TeamStatus.vue'
import DataSources from './DataSources.vue'
import OverviewFooter from './OverviewFooter.vue'

onMounted(() => {
  AOS.init({
    duration: 650,
    easing: 'ease-out-cubic',
    offset: 80,
    once: true,
    disable: () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  })
})

const emit = defineEmits<{
  openDesk: []
  openDemoForm: []
}>()
defineProps<{
  isAdmin: boolean
}>()
</script>

<template>
  <main class="relative min-h-screen overflow-hidden bg-[#06111c] text-slate-100">
    <div class="relative z-10">
      <!-- Hero: full-bleed introduction -->
      <OverviewHero
        :is-admin="isAdmin"
        @open-desk="emit('openDesk')"
        @open-demo-form="emit('openDemoForm')"
      />

      <!-- Main content sections -->
      <div class="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <!-- Global context -->
        <section
          class="relative py-16 sm:py-20 lg:py-24"
        >
          <div aria-hidden="true" class="absolute left-0 right-0 top-0 h-px bg-white/[0.08]" />

          <GlobalContext />
        </section>

        <!-- How FinFlow works -->
        <section
          class="relative py-16 sm:py-20 lg:py-24"
        >
          <div aria-hidden="true" class="absolute left-0 right-0 top-0 h-px bg-white/[0.08]" />

          <HowItWorks />
        </section>

        <!-- Audience / use cases -->
        <section
          class="relative py-16 sm:py-20 lg:py-24"
        >
          <div aria-hidden="true" class="absolute left-0 right-0 top-0 h-px bg-white/[0.08]" />

          <AudienceCards
            :is-admin="isAdmin"
            @open-desk="emit('openDesk')"
            @open-demo-form="emit('openDemoForm')"
          />
        </section>

        <!-- Data and methodology -->
        <section
          class="relative py-16 sm:py-20 lg:py-24"
        >
          <div aria-hidden="true" class="absolute left-0 right-0 top-0 h-px bg-white/[0.08]" />

          <DataSources />
        </section>

        <!-- Team / project status -->
        <section
          class="relative py-16 sm:py-20 lg:py-24"
        >
          <div aria-hidden="true" class="absolute left-0 right-0 top-0 h-px bg-white/[0.08]" />

          <TeamStatus />
        </section>
      </div>

      <!-- Footer: separate full-width closing area -->
      <div
        class="relative mt-8 border-t border-white/[0.07] bg-[#040c14]/70"
      >
        <OverviewFooter />
      </div>
    </div>
  </main>
</template>
