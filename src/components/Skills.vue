<script setup>
import { Terminal, Monitor, Server, Database, Cloud, Bot, Languages } from '@lucide/vue'
import { useI18n } from 'vue-i18n'
import { useContent } from '../composables/useContent'
import { tilt, resetTilt } from '../composables/glassTilt'

const { t } = useI18n()
const { skills } = useContent()

const icons = {
  programming: Terminal,
  frontend: Monitor,
  backend: Server,
  database: Database,
  devops: Cloud,
  ai: Bot,
  languages: Languages,
}
</script>

<template>
  <section id="skills" class="relative overflow-hidden bg-surface py-16 sm:py-24 lg:py-28 short:py-10">
    <div
      class="absolute -left-24 top-0 h-[28rem] w-[28rem] animate-breathe rounded-full blur-2xl"
      style="background: radial-gradient(circle, rgb(236 72 153 / 0.4), transparent 70%)"
    />
    <div
      class="absolute -right-24 bottom-0 h-[30rem] w-[30rem] animate-breathe rounded-full blur-2xl [animation-delay:-2.5s]"
      style="background: radial-gradient(circle, rgb(236 72 153 / 0.32), transparent 70%)"
    />

    <div class="relative mx-auto max-w-6xl px-6">
      <h2 data-reveal class="text-center font-display text-3xl font-semibold text-heading md:text-4xl">
        {{ t('skills.title') }} <span class="text-accent-pink">{{ t('skills.accent') }}</span>
      </h2>

      <div class="mt-10 grid gap-4 sm:mt-16 sm:gap-6 md:grid-cols-2 lg:grid-cols-3 short:mt-8">
        <div
          v-for="(group, index) in skills"
          :key="group.id"
          data-reveal
          class="glass-card rounded-3xl p-6 short:p-5"
          :class="
            index === skills.length - 1 &&
            'md:col-span-2 md:mx-auto md:w-[calc(50%-0.75rem)] lg:col-span-1 lg:col-start-2 lg:w-full'
          "
          @pointermove="tilt"
          @pointerleave="resetTilt"
        >
          <div class="glass-card-content">
            <h3
              class="flex items-center gap-2 font-display text-sm font-semibold uppercase tracking-wider text-accent-pink"
            >
              <component :is="icons[group.id]" :size="16" />
              {{ group.label }}
            </h3>
            <ul class="mt-4 flex flex-wrap gap-2">
              <li
                v-for="item in group.items"
                :key="item"
                class="glass-chip rounded-full px-3 py-1 text-xs text-body"
              >
                {{ item }}
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
