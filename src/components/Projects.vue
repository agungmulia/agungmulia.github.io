<script setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useContent } from '../composables/useContent'

const { t } = useI18n()
const { projects } = useContent()

// The two rebuilds I'm proudest of get room to explain themselves; the rest stay compact.
const featured = computed(() => projects.value.filter((project) => project.featured))
const others = computed(() => projects.value.filter((project) => !project.featured))

function tilt(event) {
  const card = event.currentTarget
  const rect = card.getBoundingClientRect()
  const x = (event.clientX - rect.left) / rect.width - 0.5
  const y = (event.clientY - rect.top) / rect.height - 0.5
  card.style.transform = `perspective(600px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg) translateZ(10px)`
}

function resetTilt(event) {
  event.currentTarget.style.transform = ''
}
</script>

<template>
  <section id="projects" class="mx-auto max-w-6xl px-6 py-16 sm:py-24 lg:py-28">
    <h2 data-reveal class="text-center font-display text-3xl font-semibold text-heading md:text-4xl">
      {{ t('projects.title') }} <span class="text-accent-pink">{{ t('projects.accent') }}</span>
    </h2>

    <div class="mt-10 space-y-6 sm:mt-16">
      <a
        v-for="(project, index) in featured"
        :key="project.id"
        :href="project.link"
        target="_blank"
        rel="noopener"
        data-reveal
        class="group grid overflow-hidden rounded-xl border border-line/10 bg-panel/60 transition-colors hover:border-accent-pink/40 md:grid-cols-5"
      >
        <div
          class="aspect-video overflow-hidden bg-chip/5 md:col-span-2 md:aspect-auto"
          :class="{ 'md:order-last': index % 2 === 1 }"
        >
          <img
            :src="`./img/${project.image}`"
            :alt="project.title"
            width="1200"
            height="630"
            loading="lazy"
            class="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        </div>
        <div class="p-6 text-center md:col-span-3 md:p-8 md:text-left">
          <p class="text-sm text-subtle">{{ project.year }}</p>
          <h3 class="mt-1 font-display text-xl font-semibold text-heading md:text-2xl">{{ project.title }}</h3>
          <p class="mt-3 text-sm text-muted">{{ project.description }}</p>
          <ul class="mt-4 flex flex-wrap justify-center gap-2 md:justify-start">
            <li v-for="tag in project.tags" :key="tag" class="rounded-md bg-chip/5 px-2.5 py-1 text-xs text-muted">
              {{ tag }}
            </li>
          </ul>
          <span class="mt-5 inline-block text-sm font-medium text-accent-pink group-hover:underline">
            {{ t('projects.visit') }}
          </span>
        </div>
      </a>
    </div>

    <div class="mt-6 grid gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
      <a
        v-for="project in others"
        :key="project.id"
        :href="project.link"
        target="_blank"
        rel="noopener"
        data-reveal
        class="group overflow-hidden rounded-xl border border-line/10 bg-panel/60 transition-shadow hover:shadow-xl hover:shadow-black/20"
        style="transition: transform 0.15s ease"
        @pointermove="tilt"
        @pointerleave="resetTilt"
      >
        <div v-if="project.image" class="aspect-video overflow-hidden bg-chip/5">
          <img
            :src="`./img/${project.image}`"
            :alt="project.title"
            width="640"
            height="360"
            loading="lazy"
            class="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        </div>
        <div class="p-5 text-center sm:text-left">
          <div class="flex flex-col items-center gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-2">
            <h3 class="font-display text-base font-semibold text-heading">{{ project.title }}</h3>
            <span class="shrink-0 text-xs text-subtle">{{ project.year }}</span>
          </div>
          <p v-if="project.description" class="mt-2 line-clamp-3 text-sm text-muted">{{ project.description }}</p>
          <ul class="mt-3 flex flex-wrap justify-center gap-2 sm:justify-start">
            <li v-for="tag in project.tags" :key="tag" class="rounded-md bg-chip/5 px-2.5 py-1 text-xs text-muted">
              {{ tag }}
            </li>
          </ul>
        </div>
      </a>
    </div>
  </section>
</template>
