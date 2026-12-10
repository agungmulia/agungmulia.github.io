<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { Sun, Moon, Languages } from '@lucide/vue'
import { useI18n } from 'vue-i18n'
import { profile } from '../data/portfolio'
import { useContent } from '../composables/useContent'
import { useLocale } from '../composables/useLocale'
import { useTheme } from '../composables/useTheme'
import { scrollToSection } from '../composables/scrollToSection'

const { t } = useI18n()
const { navLinks } = useContent()
const { locale, toggle: toggleLocale } = useLocale()
const { theme, toggle: toggleTheme } = useTheme()
const open = ref(false)
const active = ref('home')

function scrollTo(id) {
  open.value = false
  scrollToSection(id)
}

// The droplet: one glass blob that flows to the active link. Its two edges travel on different
// curves (the leading edge runs ahead, the trailing edge catches up), so it stretches mid-move
// and then settles like a drop of water.
const list = ref(null)
const drop = ref(null)
const edges = ref({ left: 0, right: 0 })
const direction = ref('right')
const ready = ref(false)
const activeIndex = computed(() => navLinks.value.findIndex((link) => link.id === active.value))

function place() {
  const ul = list.value
  const button = ul?.querySelectorAll('button')[activeIndex.value]
  if (!button || !ul.offsetWidth) return
  edges.value = {
    left: button.offsetLeft,
    right: ul.offsetWidth - button.offsetLeft - button.offsetWidth,
  }
}

watch(activeIndex, (now, before) => {
  direction.value = now > before ? 'right' : 'left'
  place()
  // The drop squashes a little as it lands.
  drop.value?.animate(
    [
      { transform: 'scale(1, 1)' },
      { transform: 'scale(1.04, 0.8)', offset: 0.35 },
      { transform: 'scale(0.98, 1.08)', offset: 0.7 },
      { transform: 'scale(1, 1)' },
    ],
    { duration: 650, easing: 'ease-out' },
  )
})

let observer
let resizeObserver
onMounted(() => {
  // Place it without animating, then let later moves flow.
  place()
  requestAnimationFrame(() => (ready.value = true))
  resizeObserver = new ResizeObserver(place)
  resizeObserver.observe(list.value)

  const sections = navLinks.value
    .map((link) => document.getElementById(link.id))
    .filter(Boolean)

  observer = new IntersectionObserver(
    (entries) => {
      const visible = entries.find((entry) => entry.isIntersecting)
      if (visible) active.value = visible.target.id
    },
    { rootMargin: '-40% 0px -55% 0px' },
  )
  sections.forEach((section) => observer.observe(section))
})
onUnmounted(() => {
  observer?.disconnect()
  resizeObserver?.disconnect()
})
</script>

<template>
  <header
    class="intro-nav glass-card glass-dense glass-fixed inset-x-0 top-3 z-50 mx-auto w-[calc(100%-1.5rem)] max-w-6xl rounded-2xl"
  >
    <div class="glass-card-content">
      <nav class="flex items-center justify-between px-6 py-4">
        <button class="font-display text-lg font-semibold text-heading" @click="scrollTo('home')">
          {{ profile.firstName }}<span class="text-accent-pink">{{ profile.lastName }}</span>
        </button>

        <ul ref="list" class="relative hidden items-center gap-1 text-sm sm:flex">
          <span
            ref="drop"
            class="nav-drop glass-chip rounded-full"
            :class="[ready && 'is-ready', `to-${direction}`]"
            :style="{ '--l': `${edges.left}px`, '--r': `${edges.right}px` }"
            aria-hidden="true"
          />
          <li v-for="link in navLinks" :key="link.id">
            <button
              class="relative rounded-full px-3.5 py-1.5 transition-colors"
              :class="active === link.id ? 'text-heading' : 'text-body hover:text-heading'"
              :aria-current="active === link.id ? 'true' : undefined"
              @click="scrollTo(link.id)"
            >
              {{ link.name }}
            </button>
          </li>
        </ul>

        <div class="flex items-center gap-2">
          <button
            class="rounded-full p-2 text-body transition hover:bg-chip/10 hover:text-heading"
            data-theme-toggle
            :aria-label="t('navbar.toggleTheme')"
            @click="toggleTheme"
          >
            <Sun v-if="theme === 'dark'" :size="18" />
            <Moon v-else :size="18" />
          </button>

          <button
            class="flex items-center gap-1 rounded-full p-2 text-xs font-medium uppercase text-body transition hover:bg-chip/10 hover:text-heading"
            :aria-label="t('navbar.switchLanguage')"
            @click="toggleLocale"
          >
            <Languages :size="18" />
            {{ locale }}
          </button>

          <button
            class="hidden rounded-full border border-accent-pink/40 px-4 py-1.5 text-sm text-accent-text transition hover:bg-pink-600 hover:text-white sm:block"
            @click="scrollTo('contact')"
          >
            {{ t('navbar.sayHi') }}
          </button>

          <button class="p-2 sm:hidden" :aria-label="t('navbar.toggleMenu')" @click="open = !open">
            <span
              class="block h-0.5 w-6 bg-heading transition"
              :class="{ 'translate-y-1.5 rotate-45': open }"
            />
            <span class="my-1 block h-0.5 w-6 bg-heading transition" :class="{ 'opacity-0': open }" />
            <span
              class="block h-0.5 w-6 bg-heading transition"
              :class="{ '-translate-y-1.5 -rotate-45': open }"
            />
          </button>
        </div>
      </nav>

      <ul v-if="open" class="space-y-1 border-t border-line/10 px-6 py-3 sm:hidden">
        <li v-for="link in navLinks" :key="link.id">
          <button class="block w-full py-2 text-left text-body" @click="scrollTo(link.id)">
            {{ link.name }}
          </button>
        </li>
      </ul>
    </div>
  </header>
</template>

<style scoped>
.nav-drop {
  position: absolute;
  top: 0;
  bottom: 0;
  left: var(--l);
  right: var(--r);
  pointer-events: none;
}

/* The leading edge overshoots and springs back; the trailing edge follows a beat later on a
   slower curve. The gap between the two is the stretch. */
.nav-drop.is-ready.to-right {
  transition:
    right 0.55s cubic-bezier(0.34, 1.45, 0.64, 1),
    left 0.75s cubic-bezier(0.22, 1, 0.36, 1) 0.07s;
}
.nav-drop.is-ready.to-left {
  transition:
    left 0.55s cubic-bezier(0.34, 1.45, 0.64, 1),
    right 0.75s cubic-bezier(0.22, 1, 0.36, 1) 0.07s;
}

@media (prefers-reduced-motion: reduce) {
  .nav-drop.is-ready {
    transition: none;
  }
}
</style>
