
<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import * as THREE from 'three'

const props = defineProps<{
  projectedReadiness: number
  sdg12Tier: string
}>()

const containerRef = ref<HTMLDivElement | null>(null)
const webglError = ref(false)

let scene: THREE.Scene | undefined
let camera: THREE.PerspectiveCamera | undefined
let renderer: THREE.WebGLRenderer | undefined
let coreMesh: THREE.Mesh | undefined
let wireMesh: THREE.Mesh | undefined
let coreMaterial: THREE.MeshStandardMaterial | undefined
let frameId = 0
let resizeObserver: ResizeObserver | undefined

function clamp(value: number, min = 0, max = 100) {
  return Math.min(max, Math.max(min, value))
}

function getTargetScale(readiness: number) {
  return 0.55 + (clamp(readiness) / 100) * 0.9
}

function getTier(readiness: number): string {
  if (readiness >= 85) return 'Platinum'
  if (readiness >= 75) return 'Gold'
  if (readiness >= 55) return 'Silver'
  return 'Bronze'
}

function getTargetColor(readiness: number): THREE.Color {
  const tier = getTier(readiness)

  const colors: Record<string, string> = {
    Platinum: '#a78bfa',
    Gold: '#34d399',
    Silver: '#38bdf8',
    Bronze: '#fbbf24',
  }

  return new THREE.Color(colors[tier])
}

function resizeRenderer() {
  const el = containerRef.value
  if (!el || !camera || !renderer) return

  const width = Math.max(el.clientWidth, 1)
  const height = Math.max(el.clientHeight, 1)

  camera.aspect = width / height
  camera.updateProjectionMatrix()

  renderer.setSize(width, height, false)
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
}

onMounted(() => {
  const el = containerRef.value
  if (!el) return

  try {
    scene = new THREE.Scene()

    camera = new THREE.PerspectiveCamera(
      45,
      el.clientWidth / Math.max(el.clientHeight, 1),
      0.1,
      100
    )
    camera.position.z = 4.2

    renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    })

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setSize(el.clientWidth || 260, el.clientHeight || 220)
    renderer.setClearColor(0x000000, 0)
    el.appendChild(renderer.domElement)

    const coreGeometry = new THREE.IcosahedronGeometry(1, 3)

    coreMaterial = new THREE.MeshStandardMaterial({
      color: getTargetColor(props.projectedReadiness),
      emissive: getTargetColor(props.projectedReadiness),
      emissiveIntensity: 0.45,
      roughness: 0.25,
      metalness: 0.3,
    })

    coreMesh = new THREE.Mesh(coreGeometry, coreMaterial)

    const wireGeometry = new THREE.IcosahedronGeometry(1.18, 2)
    const wireMaterial = new THREE.MeshBasicMaterial({
      color: '#94a3b8',
      wireframe: true,
      transparent: true,
      opacity: 0.3,
    })

    wireMesh = new THREE.Mesh(wireGeometry, wireMaterial)

    const initialScale = getTargetScale(props.projectedReadiness)
    coreMesh.scale.setScalar(initialScale)
    wireMesh.scale.setScalar(initialScale)

    scene.add(coreMesh, wireMesh)

    const ambientLight = new THREE.AmbientLight('#ffffff', 0.8)
    const pointLight = new THREE.PointLight('#ffffff', 1.4)
    pointLight.position.set(4, 4, 4)

    scene.add(ambientLight, pointLight)

    resizeObserver = new ResizeObserver(resizeRenderer)
    resizeObserver.observe(el)

    resizeRenderer()

    const animate = () => {
      frameId = requestAnimationFrame(animate)

      if (!coreMesh || !wireMesh || !coreMaterial || !renderer || !scene || !camera) {
        return
      }

      const targetScale = getTargetScale(props.projectedReadiness)
      const nextScale = THREE.MathUtils.lerp(coreMesh.scale.x, targetScale, 0.08)

      coreMesh.scale.setScalar(nextScale)
      wireMesh.scale.setScalar(nextScale)

      const targetColor = getTargetColor(props.projectedReadiness)

      coreMaterial.color.lerp(targetColor, 0.06)
      coreMaterial.emissive.lerp(targetColor, 0.06)

      coreMesh.rotation.y += 0.006
      coreMesh.rotation.x += 0.002
      wireMesh.rotation.y -= 0.004
      wireMesh.rotation.x += 0.001

      renderer.render(scene, camera)
    }

    animate()
  } catch (error) {
    console.error('Unable to initialize readiness visual:', error)
    webglError.value = true
  }
})

onBeforeUnmount(() => {
  cancelAnimationFrame(frameId)
  resizeObserver?.disconnect()

  if (scene) {
    scene.traverse((object) => {
      if (object instanceof THREE.Mesh) {
        object.geometry.dispose()

        const materials = Array.isArray(object.material)
          ? object.material
          : [object.material]

        materials.forEach((material) => material.dispose())
      }
    })
  }

  renderer?.dispose()
  renderer?.domElement.remove()

  scene = undefined
  camera = undefined
  renderer = undefined
  coreMesh = undefined
  wireMesh = undefined
  coreMaterial = undefined
})

const readinessLabel = computed(() => {
  const score = clamp(props.projectedReadiness)

  if (score >= 75) return 'High readiness'
  if (score >= 55) return 'Moderate readiness'
  return 'Early stage'
})

const readinessTier = computed(() => props.sdg12Tier || getTier(props.projectedReadiness))
</script>

<template>
  <section
    class="relative isolate flex min-h-[24rem] flex-col overflow-hidden rounded-2xl border border-brand-300/10 bg-slate-950/80 p-5 shadow-[0_18px_50px_rgba(2,8,23,0.3)] sm:p-6"
  >
    <!-- Header -->
    <div class="flex items-start justify-between gap-4">
      <div>
        <div class="flex items-center gap-2">
          <span class="size-1.5 rounded-full bg-brand-400" />
          <p class="text-[10px] font-semibold uppercase tracking-[0.18em] text-brand-300">
            FinFlow intelligence
          </p>
        </div>

        <h2 class="mt-2 text-lg font-semibold tracking-tight text-white">
          3D Readiness Core
        </h2>

        <p class="mt-1 max-w-sm text-xs leading-relaxed text-slate-400">
          A live visual of projected SDG 12 readiness as resource efficiency improves.
        </p>
      </div>

      <span
        class="shrink-0 rounded-full border border-brand-300/15 bg-brand-400/[0.07] px-2.5 py-1 text-[10px] font-semibold text-brand-200"
      >
        {{ readinessTier }}
      </span>
    </div>

    <!-- 3D scene -->
    <div class="relative my-3 min-h-52 flex-1">
      <div
        ref="containerRef"
        class="absolute inset-0"
        :class="{ 'opacity-0': webglError }"
      />

      <div
        v-if="webglError"
        class="absolute inset-0 grid place-items-center"
        role="status"
      >
        <div class="text-center">
          <div class="mx-auto grid size-20 place-items-center rounded-full border border-brand-300/20 bg-brand-400/[0.06]">
            <span class="text-2xl font-semibold text-brand-300">
              {{ clamp(projectedReadiness).toFixed(0) }}
            </span>
          </div>
          <p class="mt-3 text-xs text-slate-500">
            3D preview unavailable
          </p>
        </div>
      </div>

      <!-- Floating labels -->
      <div class="absolute left-0 top-3 rounded-lg border border-white/[0.07] bg-slate-950 px-3 py-2">
        <p class="text-[9px] uppercase tracking-wider text-slate-500">
          Readiness score
        </p>
        <p class="mt-1 text-sm font-semibold text-brand-300">
          {{ clamp(projectedReadiness).toFixed(1) }}%
        </p>
      </div>

      <div class="absolute bottom-3 right-0 rounded-lg border border-white/[0.07] bg-slate-950 px-3 py-2 text-right">
        <p class="text-[9px] uppercase tracking-wider text-slate-500">
          SDG 12 tier
        </p>
        <p class="mt-1 text-sm font-semibold text-sky-300">
          {{ readinessTier }}
        </p>
      </div>
    </div>

    <!-- Footer status -->
    <div class="flex items-center justify-between gap-3 rounded-xl border border-white/[0.06] bg-slate-900/70 px-4 py-3">
      <div>
        <p class="text-[10px] font-medium uppercase tracking-wider text-slate-500">
          Readiness outlook
        </p>
        <p class="mt-1 text-xs font-medium text-slate-200">
          {{ readinessLabel }}
        </p>
      </div>

      <div class="text-right">
        <p class="text-[10px] text-slate-500">
          Live scale index
        </p>
        <p class="mt-1 text-sm font-semibold tabular-nums text-brand-300">
          {{ clamp(projectedReadiness).toFixed(1) }}%
        </p>
      </div>
    </div>

    <p class="mt-3 text-[10px] leading-relaxed text-slate-500">
      Illustrative visualization based on projected readiness. It does not represent a credit decision or financing guarantee.
    </p>
  </section>
</template>
