<script setup lang="ts">
import { computed, defineAsyncComponent, onMounted, onUnmounted, ref } from 'vue'
import OverviewPage from './components/OverviewPage.vue'
import CapitalApplication from './components/CapitalApplication.vue'
import CapitalDashboard from './components/CapitalDashboard.vue'
import { selectedApplicationId } from './components/capitalWorkflow'

const CapitalOperationsDesk = defineAsyncComponent(
  () => import('./components/CapitalOperationsDesk.vue'),
)

type View = 'overview' | 'capital' | 'operations' | 'adminSignIn' | 'restricted'

const currentView = ref<View>('overview')
const showApplication = ref(false)
const username = ref('')
const password = ref('')
const showPassword = ref(false)
const signInError = ref('')
const ADMIN_SESSION_KEY = 'finflow-demo-admin-session'
const isAdmin = ref(restoreAdminSession())
const standardNavigation = [
  { id: 'overview', label: 'Overview' },
  { id: 'capital', label: 'My Capital & Impact' },
]
const navigationViews = computed(() => [
  ...standardNavigation,
  isAdmin.value
    ? { id: 'operations', label: 'Operations Desk' }
    : { id: 'adminSignIn', label: 'Admin Sign In' },
])

function restoreAdminSession() {
  try {
    return localStorage.getItem(ADMIN_SESSION_KEY) === 'active'
  } catch (error) {
    console.error('[FinFlow] Could not restore the demo admin session.', error)
    return false
  }
}

function handleStorageChange(event: StorageEvent) {
  if (event.key !== ADMIN_SESSION_KEY) return
  isAdmin.value = event.newValue === 'active'
  if (!isAdmin.value && currentView.value === 'operations') {
    currentView.value = 'capital'
  }
}

onMounted(() => window.addEventListener('storage', handleStorageChange))
onUnmounted(() => window.removeEventListener('storage', handleStorageChange))

function navigateTo(view: View) {
  if (view === 'operations' && !isAdmin.value) {
    currentView.value = 'restricted'
    return
  }
  currentView.value = view
}

function signIn() {
  signInError.value = ''
  if (username.value !== 'Team208' || password.value !== 'Team208') {
    signInError.value = 'Username or password is incorrect.'
    return
  }
  try {
    localStorage.setItem(ADMIN_SESSION_KEY, 'active')
    isAdmin.value = true
    currentView.value = 'operations'
  } catch (error) {
    console.error('[FinFlow] Could not persist the demo admin session.', error)
    signInError.value = 'Could not save this demo session in browser storage.'
  }
}

function lockDesk() {
  signInError.value = ''
  try {
    localStorage.removeItem(ADMIN_SESSION_KEY)
    isAdmin.value = false
    currentView.value = 'capital'
  } catch (error) {
    console.error('[FinFlow] Could not clear the demo admin session.', error)
    signInError.value = 'Could not lock the demo desk in browser storage.'
  }
}

function applicationSubmitted(id: string) {
  selectedApplicationId.value = id
  showApplication.value = false
  navigateTo('capital')
}
</script>

<template>
  <div class="min-h-screen overflow-x-hidden bg-[#060d18] text-slate-100">
    <header class="sticky top-0 z-40 border-b border-white/[0.07] bg-[#07111f]">
      <div class="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <button type="button" class="group flex items-center gap-3 text-left" aria-label="Go to FinFlow overview" @click="currentView = 'overview'">
          <span class="grid size-10 place-items-center rounded-xl border border-brand-400/30 bg-brand-400/10">
            <svg viewBox="0 0 24 24" fill="none" class="size-5 text-brand-300"><path d="M4 16.5 9 11l3.5 3.5L20 7M15.5 7H20v4.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" /></svg>
          </span>
          <span><span class="block text-lg font-bold tracking-tight text-white">FinFlow</span><span class="block text-[10px] font-medium uppercase tracking-[0.18em] text-slate-500">SDG 12 · Responsible Consumption &amp; Production</span></span>
        </button>

        <nav class="order-3 flex w-full gap-1 border-t border-white/[0.05] pt-2 md:order-2 md:w-auto md:border-0 md:pt-0" aria-label="Main navigation">
          <button v-for="view in navigationViews" :key="view.id" type="button" class="flex-1 rounded-lg px-3 py-2 text-[11px] font-semibold transition md:flex-none md:px-3.5 md:text-xs" :class="currentView === view.id ? 'bg-white/[0.08] text-white shadow-inner' : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-200'" @click="navigateTo(view.id as View)">
            {{ view.label }}
          </button>
        </nav>

        <div class="order-2 flex items-center gap-2 md:order-3">
          <span v-if="isAdmin" class="inline-flex rounded-full border border-brand-300/15 bg-brand-300/[0.05] px-2.5 py-1.5 text-[9px] font-semibold text-brand-200">Team208 · Admin</span>
          <button v-if="isAdmin" type="button" class="rounded-xl border border-amber-300/15 px-3.5 py-2.5 text-xs font-semibold text-amber-100 transition hover:bg-amber-300/[0.06]" @click="lockDesk">Lock Desk</button>
          <button type="button" class="inline-flex items-center gap-2 rounded-xl bg-brand-400 px-3.5 py-2.5 text-xs font-bold text-[#052016] shadow-lg shadow-brand-950/30 transition hover:bg-brand-300 sm:px-4" @click="showApplication = true">
            <svg viewBox="0 0 24 24" fill="none" class="size-4"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2" stroke-linecap="round" /></svg>
            Apply for Capital
          </button>
        </div>
      </div>
    </header>

    <p v-if="signInError && currentView === 'operations'" role="alert" class="relative z-10 mx-auto mt-3 max-w-3xl rounded-xl border border-rose-300/15 bg-rose-300/[0.04] px-4 py-3 text-xs text-rose-200">{{ signInError }}</p>

    <div v-if="currentView === 'overview'" class="relative z-10">
      <OverviewPage :is-admin="isAdmin" @open-desk="navigateTo('operations')" @open-demo-form="showApplication = true" />
    </div>
    <CapitalDashboard v-else-if="currentView === 'capital'" />
    <CapitalOperationsDesk v-else-if="currentView === 'operations' && isAdmin" />
    <main v-else-if="currentView === 'adminSignIn'" class="relative z-10 mx-auto max-w-md px-4 py-16 sm:px-6">
      <section class="rounded-2xl border border-brand-300/15 bg-[#0b1727] p-6 shadow-2xl shadow-black/30 sm:p-8">
        <p class="text-[10px] font-semibold uppercase tracking-[0.18em] text-brand-300">FinFlow · Admin access</p>
        <h1 class="mt-2 text-2xl font-semibold text-white">Operations Desk Admin Sign In</h1>
        <p class="mt-2 text-xs leading-5 text-slate-400">Sign in to review applications and manage saved installation milestones.</p>
        <form class="mt-6 space-y-4" @submit.prevent="signIn">
          <label class="block text-xs font-medium text-slate-300">Username
            <input v-model.trim="username" autocomplete="username" required class="mt-1.5 w-full rounded-xl border border-white/10 bg-[#060d18] px-3 py-3 text-sm text-white outline-none focus:border-brand-400/50" />
          </label>
          <label class="block text-xs font-medium text-slate-300">Password
            <span class="mt-1.5 flex overflow-hidden rounded-xl border border-white/10 bg-[#060d18] focus-within:border-brand-400/50">
              <input v-model="password" :type="showPassword ? 'text' : 'password'" autocomplete="current-password" required class="min-w-0 flex-1 bg-transparent px-3 py-3 text-sm text-white outline-none" />
              <button type="button" class="px-3 text-[10px] font-semibold text-slate-400 hover:text-white" :aria-label="showPassword ? 'Hide password' : 'Show password'" @click="showPassword = !showPassword">{{ showPassword ? 'Hide' : 'Show' }}</button>
            </span>
          </label>
          <p v-if="signInError" role="alert" class="text-xs text-rose-300">{{ signInError }}</p>
          <button type="submit" class="w-full rounded-xl bg-brand-400 px-4 py-3 text-xs font-bold text-[#052016] transition hover:bg-brand-300">Sign In</button>
        </form>
        <p class="mt-4 rounded-lg border border-amber-300/10 bg-amber-300/[0.035] p-3 text-[10px] leading-4 text-amber-100/70">Demo-only gate: credentials and session checks run in this browser and are not secure authentication. Do not use for real applicant or financial data; production access must be enforced by a trusted backend.</p>
      </section>
    </main>
    <section v-else class="relative z-10 mx-auto max-w-3xl px-4 py-20 text-center sm:px-6">
      <p class="text-[10px] font-semibold uppercase tracking-[0.18em] text-amber-200">Access restricted</p>
      <h1 class="mt-3 text-2xl font-semibold text-white">Operations Desk is for authorized administrators.</h1>
      <p class="mx-auto mt-3 max-w-xl text-sm leading-6 text-slate-400">Standard users can only access their own capital and impact record. Use Admin Sign In for the local demo desk; production access must be enforced by a trusted authentication and authorization service.</p>
      <button type="button" class="mt-6 rounded-xl border border-white/10 px-4 py-2.5 text-xs font-semibold text-slate-300 hover:bg-white/[0.05]" @click="navigateTo('capital')">Return to My Capital &amp; Impact</button>
    </section>

    <CapitalApplication v-if="showApplication" @close="showApplication = false" @submitted="applicationSubmitted" />
  </div>
</template>
