<script setup>
import { onMounted, onUnmounted, ref, watch } from 'vue'
import { Rocket } from '@lucide/vue'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

const visible = ref(false)
// idle -> rumble (engine warm-up) -> launch (flies off, page scrolls up) -> gone -> return -> idle
const phase = ref('idle')
const timers = []

// Heights along the flight where the rocket leaves a puff of exhaust, with the moment it gets
// there (the flight eases in, so it covers the first stretch slowly).
const puffs = [
  { y: 0, delay: 0 },
  { y: 6, delay: 380 },
  { y: 16, delay: 530 },
  { y: 32, delay: 660 },
  { y: 54, delay: 790 },
  { y: 80, delay: 900 },
]

function onScroll() {
  visible.value = window.scrollY > window.innerHeight * 0.6
}

function later(ms, fn) {
  timers.push(setTimeout(fn, ms))
}

function launch() {
  if (phase.value !== 'idle') return
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    window.scrollTo({ top: 0, behavior: 'smooth' })
    return
  }
  phase.value = 'rumble'
  later(450, () => {
    phase.value = 'launch'
    window.scrollTo({ top: 0, behavior: 'smooth' })
  })
  later(1450, () => (phase.value = 'gone'))
  // If the page has not reached the top yet, the rocket comes back down to its pad.
  later(4200, () => {
    if (phase.value === 'gone') {
      phase.value = 'return'
      later(600, () => (phase.value = 'idle'))
    }
  })
}

// Back at the top the button is removed; the next time it appears, a fresh rocket is waiting.
watch(visible, (isVisible) => {
  if (!isVisible) phase.value = 'idle'
})

onMounted(() => {
  window.addEventListener('scroll', onScroll, { passive: true })
  onScroll()
})
onUnmounted(() => {
  window.removeEventListener('scroll', onScroll)
  timers.forEach(clearTimeout)
})
</script>

<template>
  <Transition
    enter-active-class="transition duration-200 ease-out"
    enter-from-class="opacity-0 scale-90"
    enter-to-class="opacity-100 scale-100"
    leave-active-class="transition duration-150 ease-in"
    leave-from-class="opacity-100 scale-100"
    leave-to-class="opacity-0 scale-90"
  >
    <div v-if="visible" class="group fixed bottom-6 left-6 z-40 h-11 w-11">
      <!-- The launch pad -->
      <button
        class="glass-card h-full w-full rounded-full"
        :aria-label="t('common.backToTop')"
        :disabled="phase !== 'idle'"
        @click="launch"
      />

      <!-- The rocket: lifts out of the pad, so it is not part of the clipped glass -->
      <span class="rocket pointer-events-none absolute inset-0 flex items-center justify-center" :class="`is-${phase}`" aria-hidden="true">
        <Rocket :size="20" class="rocket-icon -rotate-45 text-accent-text transition-transform duration-200 group-hover:-translate-y-0.5" />
        <span class="flame" />
      </span>

      <!-- Exhaust left along the way up -->
      <template v-if="phase === 'launch'">
        <span
          v-for="puff in puffs"
          :key="puff.y"
          class="puff pointer-events-none absolute left-1/2 top-1/2"
          :style="{ '--y': `-${puff.y}vh`, animationDelay: `${puff.delay}ms` }"
        />
      </template>
    </div>
  </Transition>
</template>

<style scoped>
.rocket.is-gone {
  opacity: 0;
}

/* Flame under the nozzle: white core fading to pink, flickering while the engine runs */
.flame {
  position: absolute;
  left: 50%;
  top: calc(50% + 7px);
  width: 7px;
  height: 20px;
  margin-left: -3.5px;
  border-radius: 50% 50% 60% 60% / 18% 18% 82% 82%;
  background: linear-gradient(to bottom, #fff 0%, #f9a8d4 28%, #ec4899 62%, rgb(236 72 153 / 0) 100%);
  filter: blur(0.4px);
  transform-origin: top center;
  transform: scaleY(0);
  opacity: 0;
}
.is-rumble .flame,
.is-launch .flame {
  opacity: 1;
  animation: flicker 0.08s ease-in-out infinite alternate;
}
.is-rumble .flame {
  --len: 0.55;
}
.is-launch .flame {
  --len: 1.5;
  width: 9px;
  margin-left: -4.5px;
}
@keyframes flicker {
  from {
    transform: scaleY(calc(var(--len) * 0.85)) scaleX(0.9);
  }
  to {
    transform: scaleY(calc(var(--len) * 1.1)) scaleX(1.1);
  }
}

.is-rumble {
  animation: rumble 0.07s linear infinite;
}
@keyframes rumble {
  0% {
    transform: translate(-1px, 0.5px);
  }
  25% {
    transform: translate(1px, -0.5px);
  }
  50% {
    transform: translate(-0.5px, -1px);
  }
  75% {
    transform: translate(1px, 0.5px);
  }
  100% {
    transform: translate(-1px, 0.5px);
  }
}

.is-launch {
  animation: fly 1s cubic-bezier(0.5, 0, 0.9, 0.5) forwards;
}
@keyframes fly {
  to {
    transform: translateY(-125vh) scale(1.2);
  }
}

.is-return {
  animation: land 0.6s cubic-bezier(0.2, 0.8, 0.2, 1) backwards;
}
@keyframes land {
  from {
    opacity: 0;
    transform: translateY(36px);
  }
}

.puff {
  width: 26px;
  height: 26px;
  margin: -13px 0 0 -13px;
  border-radius: 9999px;
  background: radial-gradient(circle, rgb(255 255 255 / 0.55), rgb(249 168 212 / 0.3) 45%, transparent 70%);
  opacity: 0;
  animation: puff 0.9s ease-out forwards;
}
@keyframes puff {
  from {
    opacity: 0.8;
    transform: translateY(var(--y)) scale(0.5);
  }
  to {
    opacity: 0;
    transform: translateY(var(--y)) scale(2.6);
  }
}

@media (prefers-reduced-motion: reduce) {
  .is-rumble,
  .is-launch,
  .is-return {
    animation: none;
  }
}
</style>
