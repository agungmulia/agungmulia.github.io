<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { FileText } from '@lucide/vue'
import { profile } from '../data/portfolio'
import { useContent } from '../composables/useContent'
import { useCvPreview } from '../composables/useCvPreview'
import HeroOrbit from './HeroOrbit.vue'

const { t } = useI18n()
const { stats } = useContent()
const cvPreview = useCvPreview()

function scrollTo(id) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
}

// Stats like "4+ Years" count up from 0 to 4 once visible; non-numeric
// stats like "Node.js + Vue" just render as-is.
const parsedStats = computed(() =>
  stats.value.map((stat) => {
    const match = stat.value.match(/^(\d+)(.*)$/)
    return match ? { target: Number(match[1]), suffix: match[2] } : null
  }),
)
const counts = ref(stats.value.map(() => 0))

function displayValue(stat, index) {
  const parsed = parsedStats.value[index]
  return parsed ? `${counts.value[index]}${parsed.suffix}` : stat.value
}

function animateCount(index, target, duration = 1200) {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (reduceMotion) {
    counts.value[index] = target
    return
  }
  const start = performance.now()
  function tick(now) {
    const progress = Math.min((now - start) / duration, 1)
    const eased = 1 - Math.pow(1 - progress, 3)
    counts.value[index] = Math.round(eased * target)
    if (progress < 1) requestAnimationFrame(tick)
  }
  requestAnimationFrame(tick)
}

const statsRow = ref(null)
const stage = ref(null)

// Chips around the portrait: `depth` is how far they shift with the pointer (px), so nearer
// chips move more. Positions are percentages of the portrait column.
const orbitChips = [
  { label: 'Node.js', front: false, depth: 10, pos: { left: '-4%', top: '16%' } },
  { label: 'Docker', front: false, depth: 14, pos: { right: '-3%', top: '8%' } },
  { label: 'Vue.js', front: false, depth: 8, pos: { right: '-7%', top: '42%' } },
  { label: 'NestJS', front: true, depth: 28, pos: { left: '-8%', bottom: '26%' } },
  { label: 'RabbitMQ', front: true, depth: 34, pos: { right: '-3%', bottom: '14%' } },
  { label: 'PostgreSQL', front: true, depth: 22, pos: { left: '10%', bottom: '-2%' } },
]

function onPointerMove(event) {
  stage.value?.style.setProperty('--px', ((event.clientX / window.innerWidth - 0.5) * 2).toFixed(3))
  stage.value?.style.setProperty('--py', ((event.clientY / window.innerHeight - 0.5) * 2).toFixed(3))
}
let statsObserver

onMounted(() => {
  window.addEventListener('pointermove', onPointerMove, { passive: true })
  statsObserver = new IntersectionObserver(
    (entries) => {
      if (!entries[0].isIntersecting) return
      parsedStats.value.forEach((parsed, index) => {
        if (parsed) animateCount(index, parsed.target)
      })
      statsObserver.disconnect()
    },
    { threshold: 0.4 },
  )
  if (statsRow.value) statsObserver.observe(statsRow.value)
})
onUnmounted(() => {
  statsObserver?.disconnect()
  window.removeEventListener('pointermove', onPointerMove)
})

function tilt(event) {
  const el = event.currentTarget
  const rect = el.getBoundingClientRect()
  const x = (event.clientX - rect.left) / rect.width - 0.5
  const y = (event.clientY - rect.top) / rect.height - 0.5
  el.style.transform = `perspective(800px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg) scale3d(1.04, 1.04, 1.04)`
}

function resetTilt(event) {
  event.currentTarget.style.transform = ''
}
</script>

<template>
  <section id="home" class="relative flex items-center overflow-x-clip pb-16 pt-28 md:min-h-[100dvh] md:pb-0 md:pt-24">
    <div class="mx-auto grid w-full max-w-6xl gap-10 px-6 md:grid-cols-2 md:items-center md:gap-12">
      <div data-reveal class="text-center md:text-left">
        <p class="mb-4 text-sm text-accent-pink">
          {{ profile.role }}
          <span class="mt-1 block text-subtle sm:mt-0 sm:inline"><span class="hidden sm:inline">· </span>{{ profile.location }}</span>
        </p>
        <h1 class="font-display text-4xl font-semibold leading-tight text-heading sm:text-5xl md:text-6xl">
          {{ t('hero.greeting') }}
          <span class="text-accent-pink">{{ profile.fullName }}</span>
        </h1>
        <p class="mx-auto mt-6 max-w-lg text-muted md:mx-0">{{ t('hero.summary') }}</p>

        <div class="mt-8 flex flex-wrap justify-center gap-3 md:justify-start">
          <button
            class="rounded-lg bg-accent-solid px-6 py-3 text-sm font-medium text-white transition hover:bg-accent-deep"
            @click="scrollTo('contact')"
          >
            {{ t('hero.contact') }}
          </button>
          <button
            class="flex items-center gap-2 rounded-lg border border-line/20 px-6 py-3 text-sm font-medium text-heading transition hover:border-line/50"
            @click="cvPreview.open()"
          >
            <FileText :size="16" />
            {{ t('hero.viewCv') }}
          </button>
        </div>

        <div
          ref="statsRow"
          class="mt-10 grid grid-cols-3 gap-4 border-t border-line/10 pt-8 sm:mt-14 sm:gap-6"
        >
          <div v-for="(stat, index) in stats" :key="stat.id">
            <p class="font-display text-xl font-semibold tabular-nums text-heading sm:text-2xl">
              {{ displayValue(stat, index) }}
            </p>
            <p class="mt-1 text-xs text-subtle">{{ stat.label }}</p>
          </div>
        </div>
      </div>

      <div ref="stage" data-reveal class="relative mx-auto flex max-w-xs justify-center md:max-w-md">
        <HeroOrbit :chips="orbitChips" />
        <img
          :src="`./img/${profile.heroImage}`"
          :alt="t('hero.imageAlt')"
          width="1277"
          height="1232"
          fetchpriority="high"
          class="relative z-10 w-full max-w-[240px] object-contain transition-transform duration-500 ease-out will-change-transform sm:max-w-[320px] md:max-w-md"
          @pointermove="tilt"
          @pointerleave="resetTilt"
        />
        <HeroOrbit :chips="orbitChips" front />
      </div>
    </div>
  </section>
</template>
