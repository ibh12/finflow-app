
<script setup lang="ts">
import { Leaf, ArrowUpRight } from '@lucide/vue'
</script>

<template>
  <footer class="relative overflow-hidden border-t border-white/[0.07] bg-[#040c14]/70">
    <div aria-hidden="true" class="absolute inset-x-0 top-0 h-px bg-brand-300/20" />

    <div
      class="mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 px-5 py-8 text-center sm:flex-row sm:px-8 sm:text-left lg:px-12"
    >
      <!-- Brand / project note -->
      <div class="flex flex-col items-center gap-3 sm:flex-row sm:gap-4">
        <span
          class="grid size-10 shrink-0 place-items-center rounded-xl border border-brand-300/15 bg-brand-300/[0.06] text-brand-200"
          aria-hidden="true"
        >
          <Leaf :size="19" />
        </span>

        <div>
          <p class="text-sm font-semibold tracking-tight text-slate-200">
            FinFlow
          </p>
          <p class="mt-1 text-xs leading-5 text-slate-500">
            An early project exploring inclusive and sustainable finance.
          </p>
        </div>
      </div>

      <!-- Closing message -->
      <div class="flex flex-col items-center gap-2 sm:items-end">
        <p class="text-xs text-slate-400">
          Thank you for exploring FinFlow.
        </p>

        <span
          class="inline-flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.16em] text-brand-300/70"
        >
          Responsible growth
          <ArrowUpRight :size="12" />
        </span>
      </div>
    </div>
  </footer>
</template>
