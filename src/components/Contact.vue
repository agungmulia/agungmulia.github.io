<script setup>
import { computed } from 'vue'
import { Mail, MessageCircle } from '@lucide/vue'
import { useI18n } from 'vue-i18n'
import { profile } from '../data/portfolio'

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
    icon: MessageCircle,
  },
])
</script>

<template>
  <footer id="contact" class="mx-auto max-w-6xl px-6 py-16 sm:py-24 lg:py-28">
    <div data-reveal class="text-center">
      <h2 class="font-display text-3xl font-semibold text-heading md:text-4xl">
        {{ t('contact.title') }} <span class="text-accent-pink">{{ t('contact.accent') }}</span>
      </h2>
      <p class="mx-auto mt-4 max-w-md text-muted">
        {{ t('contact.subtitle') }}
      </p>
    </div>

    <div data-reveal class="mt-8 grid gap-4 sm:mt-12 sm:grid-cols-2 sm:gap-6">
      <a
        v-for="method in contactMethods"
        :key="method.name"
        :href="method.href"
        target="_blank"
        rel="noopener"
        class="group rounded-xl border border-line/10 bg-panel/60 p-5 text-center transition hover:border-accent-pink/40 sm:p-6 sm:text-left"
      >
        <div
          class="mx-auto flex h-10 w-10 items-center justify-center rounded-lg bg-accent-pink/15 text-accent-pink sm:mx-0"
        >
          <component :is="method.icon" :size="18" />
        </div>
        <p class="mt-4 text-sm text-subtle">{{ method.name }}</p>
        <p class="mt-1 break-all text-base text-heading sm:text-lg">{{ method.value }}</p>
        <span class="mt-4 block text-sm text-accent-pink">{{ method.cta }}</span>
      </a>
    </div>

    <div class="mt-10 flex flex-col items-center gap-6 border-t border-line/10 pt-8 sm:mt-16 sm:flex-row sm:justify-between">
      <p class="text-sm text-subtle">© {{ new Date().getFullYear() }} {{ profile.fullName }}</p>
      <div class="flex gap-5 text-sm text-muted">
        <a
          v-for="social in profile.socials"
          :key="social.name"
          :href="social.url"
          target="_blank"
          rel="noopener"
          class="py-2 transition hover:text-heading"
        >
          {{ social.name }}
        </a>
      </div>
    </div>
  </footer>
</template>
