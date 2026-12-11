<script setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useContent } from '../composables/useContent'
import { tilt, resetTilt } from '../composables/glassTilt'

const { t } = useI18n()
const { projects } = useContent()

const featured = computed(() => projects.value.filter((project) => project.featured))
const others = computed(() => projects.value.filter((project) => !project.featured))

// On the three-column layout a last row of one or two cards is centred instead of left-aligned.
function rowPlacement(index) {
  const count = others.value.length
  const leftover = count % 3
  if (leftover === 2 && index === count - 2) return 'lg:col-start-2'
  if (leftover === 1 && index === count - 1) return 'lg:col-start-3'
  return ''
}
</script>

<template>
  <section id="projects" class="relative overflow-hidden">
    <div class="relative mx-auto max-w-6xl px-6 py-16 sm:py-24 lg:py-28 short:py-10">
      <h2 data-reveal class="text-center font-display text-3xl font-semibold text-heading md:text-4xl">
        {{ t('projects.title') }} <span class="text-accent-pink">{{ t('projects.accent') }}</span>
      </h2>

      <div class="mt-10 grid gap-4 sm:mt-14 sm:gap-6 md:grid-cols-2">
        <a
          v-for="project in featured"
          :key="project.id"
          :href="project.link"
          target="_blank"
          rel="noopener"
          data-reveal
          class="glass-card group flex flex-col rounded-3xl"
          @pointermove="tilt"
          @pointerleave="resetTilt"
        >
          <div class="aspect-video overflow-hidden">
            <img :src="`./img/${project.image}`" :alt="project.title" class="h-full w-full object-cover" />
          </div>
          <div class="glass-card-content flex flex-1 flex-col p-6">
            <div class="flex items-baseline justify-between gap-3">
              <h3 class="font-display text-lg font-semibold text-heading">{{ project.title }}</h3>
              <span class="glass-chip shrink-0 rounded-full px-2.5 py-0.5 text-xs text-body">{{ project.year }}</span>
            </div>
            <p class="mt-3 text-sm text-body">{{ project.description }}</p>
            <ul class="mt-auto flex flex-wrap gap-2 pt-4">
              <li v-for="tag in project.tags" :key="tag" class="glass-chip rounded-full px-3 py-1 text-xs text-body">
                {{ tag }}
              </li>
            </ul>
            <span class="mt-5 text-sm font-medium text-accent-text underline-offset-4 group-hover:underline">
              {{ t('projects.visit') }}
            </span>
          </div>
        </a>
      </div>

      <div class="mt-4 grid gap-4 sm:mt-6 sm:grid-cols-2 sm:gap-6 lg:grid-cols-6">
        <a
          v-for="(project, index) in others"
          :key="project.id"
          :href="project.link"
          target="_blank"
          rel="noopener"
          data-reveal
          class="glass-card group flex flex-col rounded-3xl lg:col-span-2"
          :class="rowPlacement(index)"
          @pointermove="tilt"
          @pointerleave="resetTilt"
        >
          <div class="glass-card-content flex flex-1 flex-col p-5">
            <div class="flex items-baseline justify-between gap-3">
              <h3 class="font-display text-base font-semibold text-heading">{{ project.title }}</h3>
              <span class="glass-chip shrink-0 rounded-full px-2.5 py-0.5 text-xs text-body">{{ project.year }}</span>
            </div>
            <p class="mt-2 text-sm text-body">{{ project.description }}</p>
            <ul class="mt-auto flex flex-wrap gap-2 pt-4">
              <li v-for="tag in project.tags" :key="tag" class="glass-chip rounded-full px-3 py-1 text-xs text-body">
                {{ tag }}
              </li>
            </ul>
          </div>
        </a>
      </div>
    </div>
  </section>
</template>
