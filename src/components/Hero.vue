<script setup>
import { computed, defineAsyncComponent, onMounted, onUnmounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { FileText } from '@lucide/vue'
import { profile } from '../data/portfolio'
import { useContent } from '../composables/useContent'
import { useCvPreview } from '../composables/useCvPreview'
import { scrollToSection as scrollTo } from '../composables/scrollToSection'
import { introActive } from '../composables/intro'
import HeroSpace from './HeroSpace.vue'
import { tilt as cardTilt, resetTilt as resetCardTilt } from '../composables/glassTilt'

const ThreeBackground = defineAsyncComponent(() => import('./ThreeBackground.vue'))

const { t } = useI18n()
const { stats } = useContent()
const cvPreview = useCvPreview()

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

// Types the name out once the heading has come in.
const displayName = `${profile.firstName} ${profile.lastName}`
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
const typed = ref(reduceMotion ? displayName : '')
const typing = ref(!reduceMotion)
let typeTimer

function typeName(index = 0) {
  typed.value = displayName.slice(0, index)
  if (index < displayName.length) {
    typeTimer = setTimeout(() => typeName(index + 1), 80 + Math.random() * 70)
  } else {
    // Let the caret blink a few times, then it goes away.
    typeTimer = setTimeout(() => (typing.value = false), 2600)
  }
}

onMounted(() => {
  if (!reduceMotion) typeTimer = setTimeout(typeName, introActive ? 1700 : 400)
})
onUnmounted(() => clearTimeout(typeTimer))

const statsRow = ref(null)
let statsObserver

onMounted(() => {
  statsObserver = new IntersectionObserver(
    (entries) => {
      if (!entries[0].isIntersecting) return
      // During the intro the stats appear at ~2.2s; count from then.
      setTimeout(() => {
        parsedStats.value.forEach((parsed, index) => {
          if (parsed) animateCount(index, parsed.target)
        })
      }, introActive ? 2300 : 0)
      statsObserver.disconnect()
    },
    { threshold: 0.4 },
  )
  if (statsRow.value) statsObserver.observe(statsRow.value)
})
onUnmounted(() => statsObserver?.disconnect())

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
  <section id="home" class="relative flex items-center overflow-hidden bg-ink pb-16 pt-28 md:min-h-[100dvh] md:pb-12 md:pt-24 short:pb-6 short:pt-20">
    <ThreeBackground />
    <HeroSpace />

    <div class="relative z-10 mx-auto w-full max-w-6xl px-6">
      <div class="grid items-center gap-10 md:grid-cols-12 md:gap-12 short:gap-6">
        <div data-space-avoid class="text-center md:col-span-7 md:text-left">
          <p class="intro-item mb-5 text-sm short:mb-3" style="--d: 0.6s">
            <span class="font-medium text-accent-text">{{ profile.role }}</span>
            <span class="mt-1 block text-subtle sm:mt-0 sm:ml-1 sm:inline"><span class="hidden sm:inline">· </span>{{ profile.location }}</span>
          </p>
          <h1 style="--d: 0.95s" class="intro-item font-display text-4xl font-semibold leading-[1.1] text-heading sm:text-6xl lg:text-7xl short:text-5xl">
            {{ t('hero.greeting') }}
            <!-- The full name is laid out invisibly so the heading never changes size while it types. -->
            <span class="grid text-accent-pink">
              <span class="invisible col-start-1 row-start-1">{{ displayName }}</span>
              <span class="col-start-1 row-start-1" aria-hidden="true">
                {{ typed }}<span v-if="typing" class="type-caret" :class="{ 'is-done': typed.length === displayName.length }" />
              </span>
            </span>
          </h1>
          <p style="--d: 1.4s" class="intro-item mx-auto mt-6 max-w-xl text-base leading-relaxed text-muted md:mx-0 short:mt-4 short:text-sm">
            {{ t('profile.tagline') }}
          </p>

          <div style="--d: 1.8s" class="intro-item mt-8 flex flex-wrap justify-center gap-3 md:justify-start short:mt-5">
            <button
              class="rounded-lg bg-pink-600 px-6 py-3 text-sm font-medium text-white transition hover:bg-pink-700"
              @click="scrollTo('contact')"
            >
              {{ t('hero.contact') }}
            </button>
            <button
              class="glass-card rounded-lg px-6 py-3 text-sm font-medium text-heading"
              @click="cvPreview.open()"
            >
              <span class="glass-card-content flex items-center gap-2">
                <FileText :size="16" class="text-accent-text" />
                {{ t('hero.viewCv') }}
              </span>
            </button>
          </div>
        </div>

        <div class="relative mx-auto flex max-w-xs justify-center md:col-span-5 md:max-w-md">
          <div style="--d: 1s" class="intro-item absolute inset-0 m-auto h-44 w-44 rounded-full bg-accent-pink/25 blur-3xl sm:h-64 sm:w-64 md:h-80 md:w-80" />
          <img
            :src="`./img/${profile.heroImage}`"
            :alt="t('hero.imageAlt')"
            width="1277"
            height="1232"
            fetchpriority="high"
            style="--d: 1.2s" class="intro-item relative z-10 w-full max-w-[240px] object-contain transition-transform duration-500 ease-out will-change-transform sm:max-w-[320px] md:max-w-md short:max-w-[290px]"
            @pointermove="tilt"
            @pointerleave="resetTilt"
          />
        </div>
      </div>

      <div
        ref="statsRow"
        data-space-avoid
        class="mt-12 grid grid-cols-3 gap-3 text-center sm:gap-5 md:mt-14 md:text-left short:mt-6"
      >
        <div
          v-for="(stat, index) in stats"
          :key="stat.id"
          class="intro-item glass-card rounded-2xl px-3 py-4 sm:px-6 sm:py-5 short:py-3"
          :style="{ '--d': `${2.2 + index * 0.15}s` }"
          @pointermove="cardTilt"
          @pointerleave="resetCardTilt"
        >
          <div class="glass-card-content">
            <p class="font-display text-xl font-semibold tabular-nums text-heading sm:text-3xl short:text-2xl">
              {{ displayValue(stat, index) }}
            </p>
            <p class="mt-1 text-xs text-body sm:text-sm">{{ stat.label }}</p>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
