<script setup>
import { computed } from 'vue'
import { Mail } from '@lucide/vue'
import { useI18n } from 'vue-i18n'
import { profile } from '../data/portfolio'
import { brandIcons } from './brandIcons'
import { tilt, resetTilt } from '../composables/glassTilt'

const { t } = useI18n()

const contactMethods = computed(() => [
  {
    name: t('contact.email'),
    value: profile.email,
    href: `mailto:${profile.email}`,
    cta: t('contact.emailCta'),
    icon: Mail,
  },
  {
    name: t('contact.whatsapp'),
    value: profile.whatsapp,
    href: profile.whatsappUrl,
    cta: t('contact.whatsappCta'),
    icon: brandIcons.WhatsApp,
  },
])
</script>

<template>
  <footer id="contact" class="relative flex min-h-[calc(100dvh-4.125rem)] flex-col overflow-hidden">
    <div class="relative mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-6 py-16 sm:py-20 short:py-5">
      <div data-reveal class="text-center">
        <h2 class="font-display text-3xl font-semibold text-heading md:text-4xl">
          {{ t('contact.title') }} <span class="text-accent-pink">{{ t('contact.accent') }}</span>
        </h2>
        <p class="mx-auto mt-4 max-w-md text-muted">
          {{ t('contact.subtitle') }}
        </p>
      </div>

      <div class="mt-8 grid gap-4 sm:mt-12 sm:grid-cols-2 sm:gap-6 short:mt-6">
        <a
          v-for="method in contactMethods"
          :key="method.name"
          :href="method.href"
          target="_blank"
          rel="noopener"
          data-reveal
          class="glass-card group block rounded-3xl p-4 sm:p-6"
          @pointermove="tilt"
          @pointerleave="resetTilt"
        >
          <div class="glass-card-content flex items-center gap-3 sm:gap-5">
            <span class="glass-chip flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-accent-text sm:h-14 sm:w-14">
              <component :is="method.icon" :size="20" />
            </span>
            <div class="min-w-0">
              <p class="glass-chip inline-block rounded-full px-2.5 py-0.5 text-xs text-body">{{ method.name }}</p>
              <p class="mt-1.5 break-words text-sm text-heading sm:text-lg">{{ method.value }}</p>
              <span class="mt-2 inline-block text-sm font-medium text-accent-text underline-offset-4 group-hover:underline">
                {{ method.cta }}
              </span>
            </div>
          </div>
        </a>
      </div>
    </div>

    <div class="relative mx-auto w-full max-w-6xl px-6">
      <div
        class="flex flex-col items-center gap-3 border-t border-line/10 pb-20 pt-6 sm:flex-row sm:justify-between 2xl:pb-6 short:pt-4"
      >
        <p class="text-sm text-subtle">© {{ new Date().getFullYear() }} {{ profile.fullName }}</p>
        <div class="flex gap-5 text-sm text-muted">
          <a
            v-for="social in profile.socials"
            :key="social.name"
            :href="social.url"
            target="_blank"
            rel="noopener"
            class="flex items-center gap-2 py-2 transition hover:text-heading"
          >
            <component :is="brandIcons[social.name]" :size="18" />
            {{ social.name }}
          </a>
        </div>
      </div>
    </div>
  </footer>
</template>
