<script setup lang="ts">
import { Leaf, Users } from '@lucide/vue'
</script>

<template>
  <section id="team" class="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-6 lg:grid-cols-2">
    <div class="rounded-lg border border-slate-800 bg-slate-900 p-6" data-aos="fade-right" data-aos-delay="100">
      <div class="flex items-center gap-2"><Users :size="18" class="text-brand-400" /><p class="text-xs font-semibold uppercase tracking-wider text-brand-400">The team</p></div>
      <h2 class="mt-1 text-xl font-bold text-white">Built by three people</h2>
      <ul class="mt-4 divide-y divide-slate-800 text-sm">
        <li class="flex items-center justify-between py-3"><span class="font-semibold text-white">Ibrahim</span><span class="text-xs text-brand-300">Team member</span></li>
        <li class="flex items-center justify-between py-3"><span class="font-semibold text-white">Somidee</span><span class="text-xs text-slate-400">Team member</span></li>
        <li class="flex items-center justify-between py-3"><span class="font-semibold text-white">Lui</span><span class="text-xs text-slate-400">Team member</span></li>
      </ul>
    </div>

    <div class="rounded-lg border border-slate-800 bg-slate-900 p-6" data-aos="fade-left" data-aos-delay="200">
      <div class="flex items-center gap-2"><Leaf :size="18" class="text-amber-300" /><p class="text-xs font-semibold uppercase tracking-wider text-amber-300">Where we are</p></div>
      <h2 class="mt-1 text-xl font-bold text-white">Honest status</h2>
      <ul class="mt-4 list-disc space-y-2 pl-5 text-sm text-slate-300">
        <li>The pilot demonstrates tiered capital matching, evidence review and bank-managed green-equipment escrow.</li>
        <li>Scores support review only; they are not a credit decision or financing approval.</li>
        <li>Business energy and waste evidence remains subject to lender verification.</li>
        <li>Applications, review decisions and installation progress persist in this browser for end-to-end demo testing.</li>
      </ul>
    </div>
  </section>
</template>
