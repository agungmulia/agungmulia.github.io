<script setup>
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useContent } from '../composables/useContent'
import Modal from './Modal.vue'
import { tilt, resetTilt } from '../composables/glassTilt'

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
  <section id="experience" class="relative overflow-hidden bg-surface py-16 sm:py-20 lg:py-24 short:py-10">
    <div class="relative mx-auto max-w-6xl px-6">
      <h2 data-reveal class="text-center font-display text-3xl font-semibold text-heading md:text-4xl">
        {{ t('journey.title') }} <span class="text-accent-pink">{{ t('journey.accent') }}</span>
      </h2>

      <div class="mt-10 sm:mt-14">
        <h3 class="text-center font-display text-xl font-semibold text-heading md:text-left">
          {{ t('journey.experience') }}
        </h3>
        <div class="mt-6 space-y-4">
          <button
            v-for="job in experience"
            :key="job.id"
            type="button"
            data-reveal
            aria-haspopup="dialog"
            class="glass-card group block w-full rounded-3xl p-5 text-center sm:p-6 md:text-left"
            @click="openJob(job)"
            @pointermove="tilt"
            @pointerleave="resetTilt"
          >
          <div class="glass-card-content">
            <div class="flex flex-col gap-1 md:flex-row md:items-baseline md:justify-between md:gap-6">
              <p class="font-display text-lg font-semibold text-heading">{{ job.role }}</p>
              <p class="glass-chip mx-auto mt-1 w-fit rounded-full px-3 py-1 text-xs text-body md:mx-0 md:mt-0 md:shrink-0">{{ job.date }}</p>
            </div>
            <p class="text-sm font-medium text-accent-text">{{ job.company }}</p>
            <p class="mt-3 text-sm text-body">{{ job.highlight }}</p>
            <span class="mt-4 inline-block text-sm font-medium text-body underline-offset-4 transition group-hover:text-accent-text group-hover:underline">
              {{ t('common.details') }}
            </span>
          </div>
          </button>
        </div>
      </div>

      <div class="mt-12 sm:mt-16">
        <h3 class="text-center font-display text-xl font-semibold text-heading md:text-left">
          {{ t('journey.education') }}
        </h3>
        <div class="mt-6 grid gap-4 md:grid-cols-2">
          <button
            v-for="school in education"
            :key="school.id"
            type="button"
            data-reveal
            aria-haspopup="dialog"
            class="glass-card group block w-full rounded-3xl p-5 text-center sm:p-6 md:text-left"
            @click="openSchool(school)"
            @pointermove="tilt"
            @pointerleave="resetTilt"
          >
          <div class="glass-card-content flex flex-col items-center gap-4 md:flex-row md:items-start">
            <img
              :src="`./img/${school.image}`"
              :alt="school.school"
              width="56"
              height="56"
              class="h-14 w-14 shrink-0 rounded-md object-cover"
            />
            <div class="min-w-0 flex-1">
              <p class="font-display text-lg font-semibold text-heading">{{ school.school }}</p>
              <p class="text-sm font-medium text-accent-text">{{ school.major }}</p>
              <p class="glass-chip mt-2 inline-block rounded-full px-3 py-0.5 text-xs text-body">{{ school.year }}</p>
              <p class="mt-2 text-sm text-body">{{ school.note }}</p>
            </div>
          </div>
          </button>
        </div>
      </div>
    </div>

    <Modal :open="selected !== null" @close="close">
      <template v-if="selected">
        <p class="glass-chip inline-block rounded-full px-3 py-1 text-xs font-medium text-accent-text">
          {{ selected.type === 'job' ? t('journey.experience') : t('journey.education') }}
        </p>
        <h3 class="mt-3 pr-8 font-display text-2xl font-semibold text-heading">
          {{ selected.type === 'job' ? selected.role : selected.school }}
        </h3>
        <p class="text-sm font-medium text-accent-text">
          {{ selected.type === 'job' ? selected.company : selected.major }}
        </p>
        <p class="glass-chip mt-3 inline-block rounded-full px-3 py-1 text-xs text-body">
          {{ selected.date || selected.year }}
        </p>
        <ul class="mt-5 space-y-3 text-sm text-body">
          <li v-for="point in selected.points" :key="point" class="flex gap-3">
            <span class="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent-pink" />
            {{ point }}
          </li>
        </ul>
      </template>
    </Modal>
  </section>
</template>
