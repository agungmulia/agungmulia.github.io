<script setup>
import { computed, ref } from 'vue'
import { Briefcase, GraduationCap, Maximize2 } from '@lucide/vue'
import { useI18n } from 'vue-i18n'
import { useContent } from '../composables/useContent'
import Modal from './Modal.vue'

const { t } = useI18n()
const { experience, education } = useContent()

// Only the id is stored so the open modal re-renders when the locale changes.
const selectedRef = ref(null)

const selected = computed(() => {
  if (!selectedRef.value) return null
  const { type, id } = selectedRef.value
  const item = (type === 'job' ? experience : education).value.find((entry) => entry.id === id)
  return { type, ...item }
})

function openJob(job) {
  selectedRef.value = { type: 'job', id: job.id }
}

function openSchool(school) {
  selectedRef.value = { type: 'school', id: school.id }
}

function close() {
  selectedRef.value = null
}
</script>

<template>
  <section id="experience" class="bg-surface py-16 sm:py-24 lg:py-28">
    <div class="mx-auto max-w-6xl px-6">
      <h2 data-reveal class="text-center font-display text-3xl font-semibold text-heading md:text-4xl">
        {{ t('journey.title') }} <span class="text-accent-pink">{{ t('journey.accent') }}</span>
      </h2>

      <div class="mt-10 sm:mt-16">
        <h3 class="flex items-center justify-center gap-2 font-display text-lg font-semibold text-accent-pink md:justify-start">
          <Briefcase :size="16" /> {{ t('journey.experience') }}
        </h3>
        <div class="mt-4 border-t border-line/10">
          <button
            v-for="job in experience"
            :key="job.id"
            type="button"
            data-reveal
            aria-haspopup="dialog"
            class="group grid w-full gap-1 border-b border-line/10 px-2 py-6 text-center transition hover:bg-chip/5 md:grid-cols-[12rem_1fr_auto] md:gap-8 md:text-left"
            @click="openJob(job)"
          >
            <span class="text-sm text-subtle md:pt-1">{{ job.date }}</span>
            <div class="min-w-0">
              <p class="font-display text-lg font-semibold text-heading">{{ job.role }}</p>
              <p class="text-sm font-medium text-accent-pink">{{ job.company }}</p>
              <p class="mx-auto mt-2 max-w-xl text-sm text-muted md:mx-0">{{ job.highlight }}</p>
            </div>
            <Maximize2
              :size="16"
              class="mt-1.5 hidden shrink-0 text-faint opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100 md:block"
            />
          </button>
        </div>
      </div>

      <div class="mt-10 sm:mt-16">
        <h3 class="flex items-center justify-center gap-2 font-display text-lg font-semibold text-accent-pink md:justify-start">
          <GraduationCap :size="16" /> {{ t('journey.education') }}
        </h3>
        <div class="mt-6 grid gap-3 sm:gap-4 md:grid-cols-2">
          <button
            v-for="school in education"
            :key="school.id"
            type="button"
            data-reveal
            class="group flex w-full flex-col items-center gap-3 rounded-xl border border-line/10 bg-panel/60 p-5 text-center transition hover:-translate-y-1 hover:border-accent-pink/40 sm:flex-row sm:items-start sm:gap-4 sm:p-6 sm:text-left"
            @click="openSchool(school)"
          >
            <img
              :src="`./img/${school.image}`"
              :alt="school.school"
              class="h-12 w-12 shrink-0 rounded-lg object-cover"
            />
            <div class="min-w-0 flex-1">
              <p class="font-display text-base font-semibold text-heading">{{ school.school }}</p>
              <p class="text-sm font-medium text-accent-pink">{{ school.major }}</p>
              <p class="text-xs text-subtle">{{ school.year }}</p>
              <p class="mt-2 text-sm text-muted">{{ school.note }}</p>
            </div>
            <Maximize2
              :size="16"
              class="mt-1 hidden shrink-0 text-faint opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100 sm:block"
            />
          </button>
        </div>
      </div>
    </div>

    <Modal :open="selected !== null" @close="close">
      <template v-if="selected">
        <div class="flex items-center gap-2 text-sm text-subtle">
          <component :is="selected.type === 'job' ? Briefcase : GraduationCap" :size="14" />
          {{ selected.type === 'job' ? t('journey.experience') : t('journey.education') }}
        </div>
        <h3 class="mt-2 font-display text-2xl font-semibold text-heading">
          {{ selected.type === 'job' ? selected.role : selected.school }}
        </h3>
        <p class="text-sm font-medium text-accent-pink">
          {{ selected.type === 'job' ? selected.company : selected.major }}
        </p>
        <p class="mt-1 text-xs text-subtle">{{ selected.date || selected.year }}</p>
        <ul class="mt-5 space-y-3 text-sm text-muted">
          <li v-for="point in selected.points" :key="point" class="flex gap-2">
            <span class="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-faint" />
            {{ point }}
          </li>
        </ul>
      </template>
    </Modal>
  </section>
</template>
