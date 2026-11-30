<script setup lang="ts">
withDefaults(defineProps<{
  compact?: boolean
}>(), {
  compact: false,
})

const benefits = [
  {
    title: 'Lower Daily Costs',
    detail: 'Spend less on petrol/diesel and wasted raw materials every month.',
  },
  {
    title: 'Unlock Larger Loans (Up to ₦8.5M+)',
    detail: 'A verified 15%+ reduction can strengthen a Tier 2 or Tier 3 application; each tier’s other evidence and clean-energy requirements still apply.',
  },
  {
    title: 'Access Green Grants',
    detail: 'Verified reductions can support non-repayable grant co-funding toward solar and efficiency equipment.',
  },
]

const explanation = 'Waste reduction simply means cutting down what your business throws away or burns—such as generator fuel and fumes, spoiled stock, packaging scraps or production offcuts—through cleaner power and smarter operations.'
</script>

<template>
  <div
    class="rounded-xl border border-brand-300/15 bg-brand-300/[0.045] p-4"
    :class="compact ? 'mt-3 p-3' : ''"
  >
    <span class="inline-flex rounded-full border border-brand-300/15 bg-brand-300/[0.05] px-2 py-1 text-[9px] font-semibold uppercase tracking-wider text-brand-200">
      SDG 12 Aligned · Responsible Consumption &amp; Production
    </span>
    <h3 v-if="!compact" class="text-sm font-semibold text-brand-100">
      What is Waste Reduction &amp; Why Does It Matter?
    </h3>
    <p class="text-xs leading-5 text-slate-300" :class="compact ? '' : 'mt-2'">
      {{ explanation }}
    </p>
    <p class="mt-2 text-[10px] leading-4 text-slate-500">
      SDG 12.5 covers waste prevention, reduction, recycling and reuse; 12.3 covers food and post-harvest loss. Cleaner power supports efficient production, while 12.b specifically tracks sustainable-tourism impacts.
    </p>
    <ul class="mt-3 space-y-2">
      <li v-for="benefit in benefits" :key="benefit.title" class="text-xs leading-5">
        <strong class="text-brand-200">{{ benefit.title }}:</strong>
        <span class="text-slate-400"> {{ benefit.detail }}</span>
      </li>
    </ul>
  </div>
</template>
