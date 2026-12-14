<script setup>
import { onMounted, onUnmounted, ref } from 'vue'
import { introActive } from '../composables/intro'

// An astronaut (public/img/astronaut.svg) wandering around the hero, a small inline-SVG rocket that
// launches diagonally up and off the top on a loop, and two planets.

const root = ref(null)
const astro = ref(null)

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
const rand = (min, max) => min + Math.random() * (max - min)
// The floating nav bar covers the top 78px of the hero; stay below it.
const NAV_CLEARANCE = 86

// The astronaut drifts to a random spot, then another, and so on. It never settles on a spot or a
// line that would carry it behind the text: elements marked data-space-avoid are kept clear.
let current // the animation in flight
let pos = { x: 0, y: 0, r: 0 }
let timer
let stopped = false

function pickTarget(size, area, avoid, from) {
  const blocked = (x, y) =>
    avoid.some((b) => x + size.w > b.left - 14 && x < b.right + 14 && y + size.h > b.top - 14 && y < b.bottom + 14)

  for (let attempt = 0; attempt < 60; attempt++) {
    const x = rand(-size.w * 0.15, area.width - size.w * 0.85)
    const y = rand(NAV_CLEARANCE, area.height - size.h * 1.05)
    if (blocked(x, y)) continue
    // The straight path there must be clear as well.
    let clear = true
    for (let step = 1; from && step < 14 && clear; step++) {
      const t = step / 14
      clear = !blocked(from.x + (x - from.x) * t, from.y + (y - from.y) * t)
    }
    if (clear) return { x, y }
  }
  return null
}

function measure() {
  const area = root.value.getBoundingClientRect()
  const size = { w: astro.value.offsetWidth, h: astro.value.offsetHeight }
  const avoid = [...document.querySelectorAll('[data-space-avoid]')].map((el) => {
    const r = el.getBoundingClientRect()
    return { left: r.left - area.left, right: r.right - area.left, top: r.top - area.top, bottom: r.bottom - area.top }
  })
  return { area, size, avoid }
}

function wander() {
  if (stopped || !root.value || !astro.value) return
  const { area, size, avoid } = measure()

  const target = pickTarget(size, area, avoid, pos)
  if (!target) {
    // Nowhere free right now (a very small screen): rest a moment and look again.
    timer = setTimeout(wander, 3000)
    return
  }

  const distance = Math.hypot(target.x - pos.x, target.y - pos.y)
  const duration = Math.min(Math.max((distance / rand(26, 44)) * 1000, 7000), 18000)
  const rotation = rand(-16, 16)
  const previous = current
  current = astro.value.animate(
    [
      { transform: `translate(${pos.x}px, ${pos.y}px) rotate(${pos.r}deg)` },
      { transform: `translate(${target.x}px, ${target.y}px) rotate(${rotation}deg)` },
    ],
    { duration, easing: 'cubic-bezier(0.45, 0, 0.55, 1)', fill: 'forwards' },
  )
  previous?.cancel()
  pos = { ...target, r: rotation }
  current.onfinish = wander
}

// The rocket: every few seconds it lifts off from a free spot, at a random angle (mostly upwards),
// accelerating until it has left the hero. Its path keeps clear of the text like the astronaut's.
const rocket = ref(null)
let rocketAnim
let rocketTimer

function launchRocket() {
  if (stopped || !root.value || !rocket.value) return
  const { area, avoid } = measure()
  const w = rocket.value.offsetWidth
  const h = rocket.value.offsetHeight
  const reach = Math.max(w, h) * 1.2
  const blocked = (x, y) =>
    avoid.some((b) => x + w > b.left - 10 && x < b.right + 10 && y + h > b.top - 10 && y < b.bottom + 10)

  for (let attempt = 0; attempt < 60; attempt++) {
    const sx = rand(0.04, 0.94) * area.width
    const sy = rand(0.3, 0.95) * area.height
    if (blocked(sx, sy)) continue

    const angle = rand(-70, 70) // degrees clockwise from straight up
    const rad = (angle * Math.PI) / 180
    const dx = Math.sin(rad)
    const dy = -Math.cos(rad)
    // Follow the line until the rocket is fully outside the hero.
    const tx = dx > 0 ? (area.width + reach - sx) / dx : dx < 0 ? (-reach - sx) / dx : Infinity
    const ty = (-reach - sy) / dy
    const length = Math.min(tx, ty)
    const ex = sx + dx * length
    const ey = sy + dy * length

    let clear = true
    for (let step = 1; step <= 24 && clear; step++) {
      const t = step / 24
      clear = !blocked(sx + (ex - sx) * t, sy + (ey - sy) * t)
    }
    if (!clear) continue

    const duration = Math.min(Math.max((length / rand(170, 300)) * 1000, 3000), 7500)
    rocketAnim = rocket.value.animate(
      [
        { transform: `translate(${sx}px, ${sy}px) rotate(${angle}deg)`, opacity: 0, offset: 0 },
        { opacity: 1, offset: 0.1 },
        { transform: `translate(${ex}px, ${ey}px) rotate(${angle}deg)`, opacity: 1, offset: 1 },
      ],
      { duration, easing: 'cubic-bezier(0.5, 0, 0.9, 0.7)' },
    )
    rocketAnim.onfinish = scheduleRocket
    return
  }
  scheduleRocket(3000)
}

function scheduleRocket(delay = rand(4000, 11000)) {
  if (stopped) return
  rocketTimer = setTimeout(launchRocket, typeof delay === 'number' ? delay : rand(4000, 11000))
}

onMounted(() => {
  // Start in a free spot (the first one found), then drift from there.
  const { area, size, avoid } = measure()
  const start = pickTarget(size, area, avoid) ?? { x: area.width * 0.7, y: 40 }
  pos = { ...start, r: 6 }
  astro.value.style.transform = `translate(${pos.x}px, ${pos.y}px) rotate(${pos.r}deg)`
  if (reduceMotion) {
    // Still: parked in a free spot, pointing up and to the right.
    const rw = rocket.value.offsetWidth
    const rh = rocket.value.offsetHeight
    const spot = pickTarget({ w: rw, h: rh }, area, avoid) ?? { x: area.width * 0.6, y: 100 }
    rocket.value.style.transform = `translate(${spot.x}px, ${spot.y}px) rotate(40deg)`
    rocket.value.style.opacity = '1'
    return
  }
  timer = setTimeout(wander, introActive ? 3300 : 600)
  rocketTimer = setTimeout(launchRocket, introActive ? 5200 : 2000)
})
onUnmounted(() => {
  stopped = true
  clearTimeout(timer)
  clearTimeout(rocketTimer)
  current?.cancel()
  rocketAnim?.cancel()
})
</script>

<template>
  <div ref="root" class="pointer-events-none absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
    <!-- Astronaut (public/img/astronaut.svg): wanders to random spots, bobbing as it goes -->
    <div
      ref="astro"
      style="--d: 2.6s"
      class="intro-item absolute left-0 top-0 w-16 sm:w-20 md:w-24 lg:w-28 short:w-20"
    >
      <img :src="`./img/astronaut.svg`" alt="" width="3143" height="4192" class="space-float" />
    </div>

    <!-- Ringed planet: upper right, turning very slowly -->
    <div style="--d: 2.2s" class="intro-item absolute right-[3%] top-[14%] w-14 sm:w-[72px] md:right-[4%] md:top-[12%] md:w-24 lg:w-28 short:top-[15%] short:w-20">
      <svg class="space-planet" viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg" stroke-linejoin="round" stroke-linecap="round">
        <defs>
          <linearGradient id="planet-a" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stop-color="#c4b5fd" />
            <stop offset="0.62" stop-color="#a78bfa" />
            <stop offset="0.62" stop-color="#7c3aed" />
            <stop offset="1" stop-color="#7c3aed" />
          </linearGradient>
        </defs>
        <g transform="rotate(-22 100 100)" stroke="#371b45">
          <!-- back half of the ring -->
          <ellipse cx="100" cy="100" rx="94" ry="26" stroke-width="22" />
          <ellipse cx="100" cy="100" rx="94" ry="26" stroke="#f9a8d4" stroke-width="12" />
          <!-- planet -->
          <circle cx="100" cy="100" r="58" fill="url(#planet-a)" stroke-width="6" />
          <ellipse cx="78" cy="78" rx="11" ry="8" fill="#8b5cf6" stroke-width="3.5" />
          <ellipse cx="124" cy="112" rx="14" ry="10" fill="#6d28d9" stroke-width="3.5" />
          <circle cx="90" cy="124" r="6" fill="#8b5cf6" stroke-width="3" />
          <path d="M62 66 C68 52 80 44 94 42" stroke="#ffffff" stroke-width="5" opacity="0.55" />
          <!-- front half of the ring -->
          <path d="M6 100 A94 26 0 0 0 194 100" stroke-width="22" />
          <path d="M6 100 A94 26 0 0 0 194 100" stroke="#f9a8d4" stroke-width="12" />
        </g>
      </svg>
    </div>

    <!-- Small moon-planet: lower left -->
    <div style="--d: 3.1s" class="intro-item absolute bottom-[9%] left-[2%] hidden w-8 sm:block md:left-[3%] md:w-11 lg:w-12">
      <svg class="space-planet-b" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" stroke-linejoin="round" stroke-linecap="round">
        <defs>
          <linearGradient id="planet-b" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stop-color="#f9a8d4" />
            <stop offset="0.62" stop-color="#f472b6" />
            <stop offset="0.62" stop-color="#db2777" />
            <stop offset="1" stop-color="#db2777" />
          </linearGradient>
        </defs>
        <g stroke="#371b45">
          <circle cx="50" cy="50" r="40" fill="url(#planet-b)" stroke-width="5" />
          <ellipse cx="38" cy="38" rx="8" ry="6" fill="#ec4899" stroke-width="3" />
          <ellipse cx="62" cy="58" rx="10" ry="7" fill="#be185d" stroke-width="3" />
          <circle cx="40" cy="64" r="4.5" fill="#ec4899" stroke-width="2.5" />
          <path d="M26 36 C30 26 38 20 48 18" stroke="#ffffff" stroke-width="4" opacity="0.55" />
        </g>
      </svg>
    </div>

    <!-- Rocket: now and then launches from a random spot, in a random direction, and flies off -->
    <div style="--d: 2.9s" class="intro-item absolute left-0 top-0 w-8 sm:w-10 md:w-12 lg:w-14">
      <div ref="rocket" style="opacity: 0">
        <div>
          <svg class="space-drift" viewBox="0 0 120 210" fill="none" xmlns="http://www.w3.org/2000/svg" stroke-linejoin="round" stroke-linecap="round">
            <defs>
              <linearGradient id="rocket-body" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stop-color="#ffffff" />
                <stop offset="0.62" stop-color="#ffffff" />
                <stop offset="0.62" stop-color="#ddd6f3" />
                <stop offset="1" stop-color="#ddd6f3" />
              </linearGradient>
              <linearGradient id="rocket-flame" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stop-color="#fde047" />
                <stop offset="0.55" stop-color="#fb923c" />
                <stop offset="1" stop-color="#ef4444" />
              </linearGradient>
            </defs>

            <g class="rocket-flame" stroke="#2e1b3f" stroke-width="4">
              <path d="M42 142 C36 170 52 192 60 204 C68 192 84 170 78 142 Z" fill="url(#rocket-flame)" />
              <path d="M51 144 C48 160 56 172 60 180 C64 172 72 160 69 144 Z" fill="#fef08a" stroke-width="0" />
            </g>
            <g stroke="#2e1b3f" stroke-width="5">
              <path d="M31 100 C14 108 6 126 6 152 L32 130 Z" fill="#f0457f" />
              <path d="M89 100 C106 108 114 126 114 152 L88 130 Z" fill="#c22461" />
              <path d="M60 6 C94 36 100 86 93 132 L27 132 C20 86 26 36 60 6 Z" fill="url(#rocket-body)" />
              <path d="M60 6 C74 18 84 36 88 56 L32 56 C36 36 46 18 60 6 Z" fill="#f0457f" />
              <circle cx="60" cy="90" r="18" fill="#f0457f" />
              <circle cx="60" cy="90" r="11" fill="#67e8f9" stroke-width="3" />
              <rect x="43" y="130" width="34" height="13" rx="5" fill="#3b82f6" />
            </g>
            <path d="M55 86 C56 83 59 82 62 82" stroke="#ffffff" stroke-width="3" opacity="0.8" />
          </svg>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
svg,
img {
  display: block;
  width: 100%;
  height: auto;
  overflow: visible;
  filter: drop-shadow(0 10px 18px rgb(0 0 0 / 0.3));
}

.space-float {
  animation: space-float 6s ease-in-out infinite;
}
@keyframes space-float {
  0%,
  100% {
    transform: translateY(0) rotate(-8deg);
  }
  50% {
    transform: translateY(-14px) rotate(8deg);
  }
}

/* One launch every 16 seconds: a slow start, then it accelerates up and to the right, off screen. */
.space-drift {
  animation: space-drift 0.5s ease-in-out infinite alternate;
}
@keyframes space-drift {
  from {
    transform: translateX(-1px);
  }
  to {
    transform: translateX(1px);
  }
}

.rocket-flame {
  transform-box: fill-box;
  transform-origin: 50% 0;
  animation: flame 0.16s ease-in-out infinite alternate;
}
@keyframes flame {
  from {
    transform: scaleY(0.85) scaleX(0.92);
  }
  to {
    transform: scaleY(1.15) scaleX(1.05);
  }
}

.space-planet {
  animation: space-planet 14s ease-in-out infinite;
}
@keyframes space-planet {
  0%,
  100% {
    transform: translateY(0) rotate(-4deg);
  }
  50% {
    transform: translateY(-10px) rotate(4deg);
  }
}
.space-planet-b {
  animation: space-planet-b 9s ease-in-out infinite;
}
@keyframes space-planet-b {
  0%,
  100% {
    transform: translate(0, 0);
  }
  50% {
    transform: translate(6px, -8px);
  }
}

@media (prefers-reduced-motion: reduce) {
  .space-planet,
  .space-planet-b,
  .space-float,
  .space-drift,
  .rocket-flame {
    animation: none;
  }
}
</style>
