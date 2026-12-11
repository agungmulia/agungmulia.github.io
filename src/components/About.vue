<script setup>
import { useI18n } from 'vue-i18n'
import { useContent } from '../composables/useContent'
import { tilt, resetTilt } from '../composables/glassTilt'

const { t } = useI18n()
const { services } = useContent()
</script>

<template>
  <section id="about" class="relative overflow-hidden">
    <div class="relative mx-auto max-w-6xl px-6 py-16 sm:py-24 lg:py-28 short:py-10">
      <div data-reveal class="mx-auto max-w-2xl text-center">
        <h2 class="font-display text-3xl font-semibold text-heading md:text-4xl">
          {{ t('about.title') }} <span class="text-accent-pink">{{ t('about.accent') }}</span>
        </h2>
        <p class="mt-4 text-muted">{{ t('profile.tagline') }}</p>
      </div>

      <div class="mt-10 grid gap-4 sm:mt-14 sm:gap-6 md:grid-cols-3 short:mt-7">
        <article
          v-for="service in services"
          :key="service.id"
          data-reveal
          class="glass-card rounded-3xl p-6 short:p-5"
          @pointermove="tilt"
          @pointerleave="resetTilt"
        >
          <div class="glass-card-content">
          <h3 class="font-display text-xl font-semibold text-heading">{{ service.title }}</h3>
          <p class="mt-3 text-sm text-body">{{ service.summary }}</p>
          <ul class="mt-5 list-disc space-y-1.5 short:mt-3 pl-5 text-sm text-body marker:text-accent-pink">
            <li v-for="point in service.points" :key="point">{{ point }}</li>
          </ul>
          </div>
        </article>
      </div>
    </div>
  </section>
</template>
