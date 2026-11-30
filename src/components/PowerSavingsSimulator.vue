<script setup lang="ts">
import { computed } from 'vue'
import { formatNaira } from './capitalWorkflow'
import { estimatePowerSavings } from './powerSavings'

const monthlyFuelSpend = defineModel<number>('fuelSpendMonthly', { required: true })
const weeklyFuelLitres = defineModel<number>('weeklyFuelLitres', { required: true })
const weeklyFuelSpend = defineModel<number>('weeklyFuelSpendNaira', { required: true })
const runtimeHours = defineModel<number>('generatorRuntimeHours', { required: true })
const systemSizeKw = defineModel<number>('systemSizeKw', { required: true })
const systemCost = defineModel<number>('systemCostNaira', { required: true })
const fuelType = defineModel<'Diesel' | 'Petrol'>('fuelType', { required: true })

const estimate = computed(() => estimatePowerSavings({
  monthlyFuelSpend: monthlyFuelSpend.value,
  weeklyFuelLitres: weeklyFuelLitres.value,
  weeklyFuelSpend: weeklyFuelSpend.value,
  runtimeHours: runtimeHours.value,
  systemSizeKw: systemSizeKw.value,
  systemCostNaira: systemCost.value,
  fuelType: fuelType.value,
}))

function numberValue(value: number) {
  return Number.isFinite(value) && value > 0 ? value.toLocaleString('en-NG', { maximumFractionDigits: 1 }) : '—'
}
</script>

<template>
  <section class="space-y-4 rounded-xl border border-sky-300/10 bg-sky-300/[0.025] p-4">
    <div>
      <p class="text-[10px] font-semibold uppercase tracking-[0.15em] text-sky-200">Power &amp; generator savings simulator</p>
      <p class="mt-1 text-[10px] leading-4 text-slate-500">Enter recent fuel use and the planned system size for a rough planning estimate.</p>
    </div>

    <div class="grid gap-3 sm:grid-cols-2">
      <label class="text-[10px] text-slate-400">Monthly fuel spend (₦)
        <input v-model.number="monthlyFuelSpend" type="number" min="0" class="mt-1 w-full rounded-lg border border-white/10 bg-[#060d18] px-2.5 py-2 text-xs text-white outline-none focus:border-sky-300/40" />
      </label>
      <label class="text-[10px] text-slate-400">Weekly fuel use (litres)
        <input v-model.number="weeklyFuelLitres" type="number" min="0" step="0.1" class="mt-1 w-full rounded-lg border border-white/10 bg-[#060d18] px-2.5 py-2 text-xs text-white outline-none focus:border-sky-300/40" />
      </label>
      <label class="text-[10px] text-slate-400">Weekly fuel spend (₦, optional)
        <input v-model.number="weeklyFuelSpend" type="number" min="0" class="mt-1 w-full rounded-lg border border-white/10 bg-[#060d18] px-2.5 py-2 text-xs text-white outline-none focus:border-sky-300/40" />
      </label>
      <label class="text-[10px] text-slate-400">Generator runtime (hours/month)
        <input v-model.number="runtimeHours" type="number" min="0" step="1" class="mt-1 w-full rounded-lg border border-white/10 bg-[#060d18] px-2.5 py-2 text-xs text-white outline-none focus:border-sky-300/40" />
      </label>
      <label class="text-[10px] text-slate-400">Target system size (kW)
        <input v-model.number="systemSizeKw" type="number" min="0" step="0.1" class="mt-1 w-full rounded-lg border border-white/10 bg-[#060d18] px-2.5 py-2 text-xs text-white outline-none focus:border-sky-300/40" />
      </label>
      <label class="text-[10px] text-slate-400">Estimated installed cost (₦, optional)
        <input v-model.number="systemCost" type="number" min="0" class="mt-1 w-full rounded-lg border border-white/10 bg-[#060d18] px-2.5 py-2 text-xs text-white outline-none focus:border-sky-300/40" />
      </label>
      <label class="text-[10px] text-slate-400 sm:col-span-2">Generator fuel
        <select v-model="fuelType" class="mt-1 w-full rounded-lg border border-white/10 bg-[#060d18] px-2.5 py-2 text-xs text-white outline-none focus:border-sky-300/40">
          <option>Diesel</option>
          <option>Petrol</option>
        </select>
      </label>
    </div>

    <div class="grid gap-2 sm:grid-cols-3">
      <div class="rounded-lg border border-white/[0.06] bg-black/10 p-3">
        <p class="text-[9px] uppercase tracking-wide text-slate-500">Estimated monthly fuel savings</p>
        <p class="mt-1 text-sm font-semibold text-brand-200">{{ estimate.savingsNaira === null ? '—' : formatNaira(estimate.savingsNaira) }}</p>
      </div>
      <div class="rounded-lg border border-white/[0.06] bg-black/10 p-3">
        <p class="text-[9px] uppercase tracking-wide text-slate-500">Fuel avoided / CO₂ equivalent</p>
        <p class="mt-1 text-sm font-semibold text-sky-200">{{ estimate.avoidedFuelLitres === null ? '—' : `${numberValue(estimate.avoidedFuelLitres)} L · ${numberValue(estimate.avoidedEmissionsKg ?? 0)} kg` }}</p>
      </div>
      <div class="rounded-lg border border-white/[0.06] bg-black/10 p-3">
        <p class="text-[9px] uppercase tracking-wide text-slate-500">Simple payback</p>
        <p class="mt-1 text-sm font-semibold text-white">{{ estimate.paybackMonths === null ? '—' : `${numberValue(estimate.paybackMonths)} months` }}</p>
      </div>
    </div>

    <p class="text-[9px] leading-4 text-slate-600">
      Planning estimate only: assumes 0.8 system efficiency, 0.25 L/kWh generator use, up to 120 monthly solar-runtime hours, and 2.68 kg CO₂/L diesel or 2.31 kg CO₂/L petrol. Actual savings depend on site, load, fuel price and installation; no savings or financing are guaranteed.
    </p>
  </section>
</template>
