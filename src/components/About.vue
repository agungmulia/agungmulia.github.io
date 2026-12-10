<script setup>
import { useI18n } from 'vue-i18n'
import { useContent } from '../composables/useContent'

const { t } = useI18n()
const { services } = useContent()
</script>

<template>
  <section id="about" class="mx-auto max-w-6xl px-6 py-16 sm:py-20 lg:py-24">
    <div data-reveal class="mx-auto max-w-2xl text-center">
      <h2 class="font-display text-3xl font-semibold text-heading md:text-4xl">
        {{ t('about.title') }} <span class="text-accent-pink">{{ t('about.accent') }}</span>
      </h2>
      <p class="mt-4 text-muted">{{ t('profile.tagline') }}</p>
    </div>

    <div class="mt-10 divide-y divide-line/10 border-y border-line/10 sm:mt-16">
      <article
        v-for="service in services"
        :key="service.id"
        data-reveal
        class="grid gap-5 py-8 text-center md:grid-cols-5 md:gap-10 md:py-10 md:text-left"
      >
        <div class="md:col-span-2">
          <h3 class="font-display text-xl font-semibold text-heading">{{ service.title }}</h3>
          <p class="mt-2 text-sm text-muted">{{ service.summary }}</p>
        </div>
        <div class="md:col-span-3">
          <p class="text-sm text-subtle">{{ service.detail }}</p>
          <ul class="mx-auto mt-4 max-w-md space-y-2 text-left text-sm text-muted md:mx-0 md:max-w-none">
            <li v-for="point in service.points" :key="point" class="flex items-start gap-2">
              <span class="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent-pink" />
              {{ point }}
            </li>
          </ul>
        </div>
      </article>
    </div>
  </section>
</template>
