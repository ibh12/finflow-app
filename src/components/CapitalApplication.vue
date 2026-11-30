<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import {
  addApplication,
  formatNaira,
  getReadinessBreakdown,
  getTier,
  scoreDraft,
  TIER_DETAILS,
  type ApplicationDraft,
} from './capitalWorkflow'
import WasteReductionInfo from './WasteReductionInfo.vue'
import PowerSavingsSimulator from './PowerSavingsSimulator.vue'
import { estimatePowerSavings } from './powerSavings'

const emit = defineEmits<{
  close: []
  submitted: [id: string]
}>()

const step = ref(1)
const errorMessage = ref('')
const draft = reactive<ApplicationDraft>({
  businessName: '',
  location: '',
  sector: 'Retail',
  monthlyRevenue: 0,
  bankAccount: false,
  documentsReady: false,
  fundingType: 'Hybrid Loan + Grant',
  requestedAmount: 0,
  powerSource: 'PHCN / National Grid',
  powerFirstFocus: false,
  fuelSpendMonthly: 0,
  weeklyFuelLitres: 0,
  weeklyFuelSpendNaira: 0,
  generatorRuntimeHours: 0,
  systemSizeKw: 0,
  systemCostNaira: 0,
  fuelType: 'Diesel',
  monthlyWasteKg: 0,
  wasteBaselineMeasured: false,
  wasteCategories: [],
  wastePractice: 'Not yet measured',
  wasteReductionPct: 0,
  upgrades: [],
  evidenceFiles: [],
})

const readinessScore = computed(() => scoreDraft(draft))
const estimatedTier = computed(() => getTier(readinessScore.value))
const tierDetails = computed(() => TIER_DETAILS[estimatedTier.value])
const readinessBreakdown = computed(() => getReadinessBreakdown(draft))
const nextReadinessActions = computed(() => readinessBreakdown.value
  .filter((criterion) => criterion.points < criterion.maximum)
  .slice(0, 3))
const maxFunding = computed(() => {
  if (draft.fundingType === 'Loan') return tierDetails.value.loan
  if (draft.fundingType === 'Grant') return tierDetails.value.grant
  return tierDetails.value.loan + tierDetails.value.grant
})
const powerEstimate = computed(() => estimatePowerSavings({
  monthlyFuelSpend: draft.fuelSpendMonthly,
  weeklyFuelLitres: draft.weeklyFuelLitres,
  weeklyFuelSpend: draft.weeklyFuelSpendNaira,
  runtimeHours: draft.generatorRuntimeHours,
  systemSizeKw: draft.systemSizeKw,
  systemCostNaira: draft.systemCostNaira,
  fuelType: draft.fuelType,
}))

const sectors = [
  'Retail',
  'Agro-processing',
  'Cold Storage',
  'Tailoring / Manufacturing',
  'Food & Hospitality',
  'Other',
]
const upgradeOptions = [
  'Solar PV + Lithium Battery System',
  'Energy-Efficient Cold Storage / Machinery',
  'Waste-to-Value / Recycling Equipment',
]
const wasteCategories = [
  'Spoiled produce / post-harvest loss',
  'Production offcuts',
  'Packaging / scrap',
  'Generator fuel / fumes',
]

function nextStep() {
  errorMessage.value = ''
  if (step.value === 1 && (!draft.businessName.trim() || !draft.location.trim() || draft.monthlyRevenue <= 0)) {
    errorMessage.value = 'Add your business name, location and monthly revenue to continue.'
    return
  }
  if (step.value === 2 && (!draft.powerSource || !draft.wastePractice)) {
    errorMessage.value = 'Complete your energy and waste baseline to continue.'
    return
  }
  step.value = Math.min(3, step.value + 1)
}

function addFiles(event: Event, group: 'energy' | 'waste') {
  const input = event.target as HTMLInputElement
  const files = Array.from(input.files ?? [])
  const names = files.map((file) => `${group === 'energy' ? 'Energy evidence' : 'Waste evidence'} · ${file.name}`)
  draft.evidenceFiles = [...new Set([...draft.evidenceFiles, ...names])]
  input.value = ''
}

function removeFile(fileName: string) {
  draft.evidenceFiles = draft.evidenceFiles.filter((file) => file !== fileName)
}

function submitApplication() {
  if (!draft.businessName.trim() || !draft.location.trim() || draft.monthlyRevenue <= 0) {
    step.value = 1
    errorMessage.value = 'Complete the required business details before submitting.'
    return
  }
  const application = addApplication({ ...draft, upgrades: [...draft.upgrades], evidenceFiles: [...draft.evidenceFiles] })
  emit('submitted', application.id)
}
</script>

<template>
  <div
    class="fixed inset-0 z-50 overflow-y-auto bg-[#020711]/85 p-3 sm:p-6"
    role="dialog"
    aria-modal="true"
    aria-labelledby="capital-form-title"
    @click.self="emit('close')"
  >
    <div class="mx-auto my-2 grid w-full max-w-6xl gap-5 lg:my-8 lg:grid-cols-[minmax(0,1fr)_320px]">
      <section class="overflow-hidden rounded-2xl border border-white/[0.09] bg-[#0b1727] shadow-2xl shadow-black/50">
        <header class="flex items-start justify-between gap-4 border-b border-white/[0.07] bg-[#0d1a27] p-5 sm:p-7">
          <div>
            <p class="text-[10px] font-semibold uppercase tracking-[0.18em] text-brand-300">FinFlow · SDG 12 capital pathways</p>
            <h1 id="capital-form-title" class="mt-2 text-2xl font-semibold text-white">Check readiness / Apply for Capital</h1>
            <p class="mt-2 max-w-2xl text-sm leading-6 text-slate-400">For African small businesses: complete a three-step profile to preview a tiered capital pathway. This pilot currently displays amounts in Nigerian naira (NGN).</p>
          </div>
          <button type="button" class="rounded-lg border border-white/10 px-3 py-2 text-xs text-slate-300 hover:bg-white/[0.06]" @click="emit('close')">Close</button>
        </header>

        <div class="grid grid-cols-3 gap-2 px-5 pt-5 sm:px-7">
          <div v-for="(label, index) in ['Business baseline', 'Energy & waste', 'Upgrades & evidence']" :key="label" class="rounded-lg border px-3 py-2 text-center text-[10px] font-semibold sm:text-xs" :class="step === index + 1 ? 'border-brand-400/30 bg-brand-400/[0.08] text-brand-200' : step > index + 1 ? 'border-brand-400/15 text-brand-400' : 'border-white/[0.06] text-slate-500'">
            {{ String(index + 1).padStart(2, '0') }} · {{ label }}
          </div>
        </div>

        <form class="space-y-5 p-5 sm:p-7" @submit.prevent="step < 3 ? nextStep() : submitApplication()">
          <fieldset v-if="step === 1" class="grid gap-4 sm:grid-cols-2">
            <legend class="mb-1 text-sm font-semibold text-white">Business &amp; financial baseline</legend>
            <label class="text-xs text-slate-300">Business name
              <input v-model.trim="draft.businessName" required maxlength="100" placeholder="e.g. Kubwa Harvest Agro-Processors" class="mt-1.5 w-full rounded-xl border border-white/10 bg-[#060d18] px-3 py-3 text-sm text-white outline-none focus:border-brand-400/50" />
            </label>
            <label class="text-xs text-slate-300">State / city
              <input v-model.trim="draft.location" required maxlength="80" placeholder="e.g. Abuja, FCT" class="mt-1.5 w-full rounded-xl border border-white/10 bg-[#060d18] px-3 py-3 text-sm text-white outline-none focus:border-brand-400/50" />
            </label>
            <label class="text-xs text-slate-300">Sector
              <select v-model="draft.sector" class="mt-1.5 w-full rounded-xl border border-white/10 bg-[#060d18] px-3 py-3 text-sm text-white outline-none focus:border-brand-400/50">
                <option v-for="sector in sectors" :key="sector">{{ sector }}</option>
              </select>
            </label>
            <label class="text-xs text-slate-300">Monthly revenue (₦)
              <input v-model.number="draft.monthlyRevenue" type="number" min="0" required class="mt-1.5 w-full rounded-xl border border-white/10 bg-[#060d18] px-3 py-3 text-sm text-white outline-none focus:border-brand-400/50" />
            </label>
            <label class="text-xs text-slate-300">Requested funding (₦)
              <input v-model.number="draft.requestedAmount" type="number" min="0" class="mt-1.5 w-full rounded-xl border border-white/10 bg-[#060d18] px-3 py-3 text-sm text-white outline-none focus:border-brand-400/50" />
            </label>
            <label class="text-xs text-slate-300">Funding type
              <select v-model="draft.fundingType" class="mt-1.5 w-full rounded-xl border border-white/10 bg-[#060d18] px-3 py-3 text-sm text-white outline-none focus:border-brand-400/50">
                <option>Loan</option><option>Grant</option><option>Hybrid Loan + Grant</option>
              </select>
            </label>
            <label class="flex items-start gap-2 rounded-xl border border-white/[0.07] bg-white/[0.02] p-3 text-xs leading-5 text-slate-300 sm:col-span-2">
              <input v-model="draft.bankAccount" type="checkbox" class="mt-1 accent-brand-400" />
              The business has a commercial bank or mobile money account
            </label>
            <label class="flex items-start gap-2 rounded-xl border border-white/[0.07] bg-white/[0.02] p-3 text-xs leading-5 text-slate-300 sm:col-span-2">
              <input v-model="draft.documentsReady" type="checkbox" class="mt-1 accent-brand-400" />
              BVN and CAC / business identity documents are ready for review
            </label>
          </fieldset>

          <fieldset v-else-if="step === 2" class="grid gap-4 sm:grid-cols-2">
            <legend class="mb-1 text-sm font-semibold text-white">Energy &amp; waste metrics</legend>
            <label class="text-xs text-slate-300">Primary power source
              <select v-model="draft.powerSource" class="mt-1.5 w-full rounded-xl border border-white/10 bg-[#060d18] px-3 py-3 text-sm text-white outline-none focus:border-brand-400/50">
                <option>PHCN / National Grid</option><option>Petrol / Diesel Generator</option><option>Solar / Inverter</option>
              </select>
            </label>
            <label class="flex items-start gap-2 rounded-xl border border-sky-300/10 bg-sky-300/[0.035] p-3 text-xs leading-5 text-slate-300">
              <input v-model="draft.powerFirstFocus" type="checkbox" class="mt-1 accent-sky-300" />
              Power-First Focus: my first priority is reducing generator fuel use and fumes. Other waste categories can stay unmeasured for now.
            </label>
            <div class="sm:col-span-2">
              <PowerSavingsSimulator
                v-model:fuel-spend-monthly="draft.fuelSpendMonthly"
                v-model:weekly-fuel-litres="draft.weeklyFuelLitres"
                v-model:weekly-fuel-spend-naira="draft.weeklyFuelSpendNaira"
                v-model:generator-runtime-hours="draft.generatorRuntimeHours"
                v-model:system-size-kw="draft.systemSizeKw"
                v-model:system-cost-naira="draft.systemCostNaira"
                v-model:fuel-type="draft.fuelType"
              />
              <p class="mt-2 text-[10px] leading-4 text-slate-500">Baseline helper: use a recent week of fuel litres, ₦ spend and generator runtime from receipts or a notebook. A 0/blank fuel entry means not logged yet—not zero consumption.</p>
            </div>
            <label class="text-xs text-slate-300">Waste output (kg/month)
              <input v-model.number="draft.monthlyWasteKg" type="number" min="0" :disabled="!draft.wasteBaselineMeasured" placeholder="Not yet measured" class="mt-1.5 w-full rounded-xl border border-white/10 bg-[#060d18] px-3 py-3 text-sm text-white outline-none focus:border-brand-400/50 disabled:cursor-not-allowed disabled:opacity-50" />
            </label>
            <label class="text-xs text-slate-300">Waste practices
              <select v-model="draft.wastePractice" class="mt-1.5 w-full rounded-xl border border-white/10 bg-[#060d18] px-3 py-3 text-sm text-white outline-none focus:border-brand-400/50">
                <option>Not yet measured</option><option>Basic collection; not yet measured</option><option>Separates recyclables</option><option>Composts organic waste</option><option>Logs waste diversion / recycling</option>
              </select>
            </label>
            <WasteReductionInfo class="sm:col-span-2" />
            <div class="space-y-3 rounded-xl border border-white/[0.07] bg-white/[0.02] p-3 sm:col-span-2">
              <label class="flex items-start gap-2 text-xs leading-5 text-slate-300">
                <input v-model="draft.wasteBaselineMeasured" type="checkbox" class="mt-1 accent-brand-400" />
                I have measured this baseline. Enter 0 kg only if you confirmed there is no waste.
              </label>
              <p v-if="!draft.wasteBaselineMeasured" class="text-[10px] leading-4 text-amber-200/80">
                Not measured yet? Leave the amount blank and choose what you want to start tracking below—0 kg does not mean zero waste unless measured.
              </p>
              <fieldset>
                <legend class="mb-2 text-[10px] font-semibold uppercase tracking-wider text-slate-400">Choose waste types to start logging (optional with Power-First Focus)</legend>
                <div class="grid gap-2 sm:grid-cols-2">
                  <label v-for="category in wasteCategories" :key="category" class="flex items-start gap-2 text-xs text-slate-300">
                    <input v-model="draft.wasteCategories" type="checkbox" :value="category" class="mt-0.5 accent-brand-400" />
                    {{ category }}
                  </label>
                </div>
              </fieldset>
            </div>
            <label class="text-xs text-slate-300 sm:col-span-2">Target waste reduction: {{ draft.wasteReductionPct }}%
              <input v-model.number="draft.wasteReductionPct" type="range" min="0" max="60" step="5" class="mt-3 w-full accent-brand-400" />
              <span class="mt-1 flex justify-between text-[10px] text-slate-500"><span>0%</span><span>60%</span></span>
            </label>
            <p class="rounded-xl border border-sky-300/10 bg-sky-300/[0.04] p-3 text-xs leading-5 text-sky-100/70 sm:col-span-2">
              Baseline values are applicant declarations until verified. A 20% or greater waste-reduction commitment supports the Transition Partner pathway.
            </p>
          </fieldset>

          <fieldset v-else class="space-y-5">
            <legend class="mb-3 text-sm font-semibold text-white">Select upgrades and attach evidence</legend>
            <div class="grid gap-2 sm:grid-cols-3">
              <label v-for="upgrade in upgradeOptions" :key="upgrade" class="flex items-start gap-2 rounded-xl border border-white/[0.07] bg-white/[0.02] p-3 text-xs leading-5 text-slate-300">
                <input v-model="draft.upgrades" type="checkbox" :value="upgrade" class="mt-1 accent-brand-400" />
                {{ upgrade }}
              </label>
            </div>
            <div class="grid gap-3 sm:grid-cols-2">
              <label class="cursor-pointer rounded-xl border border-dashed border-sky-300/20 bg-sky-300/[0.03] p-4 text-xs text-slate-300 hover:bg-sky-300/[0.06]">
                <span class="block font-semibold text-sky-200">Utility bills / fuel receipts</span>
                <span class="mt-1 block text-slate-500">NEPA / DisCo bills, petrol or diesel receipts · simulated attachment</span>
                <input type="file" multiple accept=".pdf,.png,.jpg,.jpeg,.csv" class="sr-only" @change="addFiles($event, 'energy')" />
              </label>
              <label class="cursor-pointer rounded-xl border border-dashed border-brand-300/20 bg-brand-300/[0.03] p-4 text-xs text-slate-300 hover:bg-brand-300/[0.06]">
                <span class="block font-semibold text-brand-200">Waste collection / recycling logs</span>
                <span class="mt-1 block text-slate-500">Diversion, plastics, organic waste or packaging logs · simulated attachment</span>
                <input type="file" multiple accept=".pdf,.png,.jpg,.jpeg,.csv,.xlsx" class="sr-only" @change="addFiles($event, 'waste')" />
              </label>
            </div>
            <ul v-if="draft.evidenceFiles.length" class="space-y-2" aria-label="Attached evidence">
              <li v-for="file in draft.evidenceFiles" :key="file" class="flex items-center justify-between rounded-lg border border-white/[0.06] px-3 py-2 text-xs text-slate-300">
                {{ file }}
                <button type="button" class="text-rose-300 hover:text-rose-200" :aria-label="`Remove ${file}`" @click="removeFile(file)">Remove</button>
              </li>
            </ul>
            <p class="rounded-xl border border-amber-300/10 bg-amber-300/[0.04] p-3 text-xs leading-5 text-amber-100/70">
              Demo mode: only attachment names are saved in this browser. No files or personal financial information are uploaded to a lender.
            </p>
          </fieldset>

          <p v-if="errorMessage" role="alert" class="text-xs text-rose-300">{{ errorMessage }}</p>
          <div class="flex flex-col-reverse justify-between gap-2 border-t border-white/[0.06] pt-4 sm:flex-row">
            <button type="button" class="rounded-xl border border-white/10 px-4 py-2.5 text-xs font-semibold text-slate-300 hover:bg-white/[0.05]" @click="step === 1 ? emit('close') : step--">
              {{ step === 1 ? 'Cancel' : 'Back' }}
            </button>
            <button type="submit" class="rounded-xl bg-brand-400 px-5 py-2.5 text-xs font-bold text-[#052016] transition hover:bg-brand-300">
              {{ step === 3 ? 'Submit application' : 'Continue' }}
            </button>
          </div>
        </form>
      </section>

      <aside class="h-fit rounded-2xl border border-brand-300/15 bg-[#0b1928] p-5 shadow-xl lg:sticky lg:top-6">
        <p class="text-[10px] font-semibold uppercase tracking-[0.18em] text-brand-300">Live estimate · NGN</p>
        <p class="mt-4 text-sm text-slate-400">Estimated readiness score</p>
        <div class="mt-1 flex items-baseline gap-2">
          <strong class="text-4xl tabular-nums text-white">{{ readinessScore }}</strong><span class="text-sm text-slate-500">/ 100</span>
        </div>
        <div class="mt-3 h-2 overflow-hidden rounded-full bg-slate-800"><div class="h-full rounded-full bg-brand-500 transition-all" :style="{ width: `${readinessScore}%` }" /></div>
        <div class="mt-5 rounded-xl border border-brand-300/15 bg-brand-300/[0.05] p-4">
          <p class="text-xs text-slate-400">Estimated tier</p>
          <p class="mt-1 text-lg font-semibold text-brand-200">Tier {{ estimatedTier }} · {{ tierDetails.name }}</p>
          <p class="mt-2 text-xs leading-5 text-slate-400">{{ tierDetails.unlock }}</p>
        </div>
        <div class="mt-4 space-y-3">
          <div class="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
            <p class="text-[10px] uppercase tracking-wider text-slate-500">Maximum eligible pathway</p>
            <p class="mt-1 text-lg font-semibold text-white">{{ formatNaira(maxFunding) }}</p>
            <p class="mt-1 text-[10px] text-slate-500">{{ draft.fundingType }} · Tier limits are indicative, not a financing offer.</p>
          </div>
          <div class="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
            <p class="text-[10px] uppercase tracking-wider text-slate-500">Estimated monthly generator fuel savings</p>
            <p class="mt-1 text-lg font-semibold text-brand-200">{{ powerEstimate.savingsNaira === null ? '—' : formatNaira(powerEstimate.savingsNaira) }}</p>
            <p class="mt-1 text-[10px] text-slate-500">Calculated from your logged weekly litres, spend, runtime and planned system size.</p>
          </div>
        </div>
        <div class="mt-4 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
          <p class="text-[10px] font-semibold uppercase tracking-wider text-slate-500">What can improve this readiness estimate?</p>
          <ul class="mt-2 space-y-2">
            <li v-for="criterion in nextReadinessActions" :key="criterion.label" class="text-[10px] leading-4 text-slate-400">
              <span class="text-brand-200">{{ criterion.label }} · {{ criterion.maximum - criterion.points }} pts</span>
              <span class="block text-slate-500">{{ criterion.action }}</span>
            </li>
          </ul>
        </div>
        <p class="mt-4 text-[10px] leading-5 text-slate-600">Estimate only. Verification, lender assessment and pilot capital availability determine any real approval.</p>
      </aside>
    </div>
  </div>
</template>
