<script setup>
import { ref, watch } from 'vue'
import { X } from '@lucide/vue'
import { useI18n } from 'vue-i18n'
import { spot as moveSpot } from '../composables/glassTilt'

const props = defineProps({
  open: { type: Boolean, default: false },
  panelClass: { type: String, default: 'max-w-lg' },
  // Light spot that follows the pointer; off where the content (a PDF) takes the pointer.
  spot: { type: Boolean, default: true },
  // Fill the viewport height; the slot lays itself out and scrolls only what it needs to.
  fill: { type: Boolean, default: false },
})
const emit = defineEmits(['close'])

const { t } = useI18n()
const dialog = ref(null)

watch(
  () => props.open,
  (isOpen) => {
    if (isOpen) dialog.value?.showModal()
    else dialog.value?.close()
  },
)

function onBackdropClick(event) {
  if (event.target === dialog.value) emit('close')
}
</script>

<template>
  <dialog
    ref="dialog"
    class="w-[calc(100%-1.5rem)] overflow-visible bg-transparent p-0 text-body backdrop:backdrop-blur-sm"
    :class="panelClass"
    @click="onBackdropClick"
    @close="emit('close')"
  >
    <div
      class="glass-card glass-dense rounded-3xl"
      :class="{ 'glass-static': !spot }"
      @pointermove="spot && moveSpot($event)"
    >
      <div
        class="glass-card-content relative p-5 sm:p-8"
        :class="fill ? 'flex h-[90dvh] flex-col overflow-hidden' : 'max-h-[80vh] overflow-y-auto'"
      >
        <button
          class="absolute right-4 top-4 sm:right-6 sm:top-6 text-body transition hover:text-accent-text"
          :aria-label="t('common.close')"
          @click="emit('close')"
        >
          <X :size="20" />
        </button>
        <slot />
      </div>
    </div>
  </dialog>
</template>
