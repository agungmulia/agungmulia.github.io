<script setup>
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import {
  Search,
  ArrowRight,
  Mail,
  FileText,
  SunMoon,
  Languages,
} from '@lucide/vue'
import { useI18n } from 'vue-i18n'
import { profile } from '../data/portfolio'
import { useContent } from '../composables/useContent'
import { useLocale } from '../composables/useLocale'
import { useTheme } from '../composables/useTheme'
import { useCvPreview } from '../composables/useCvPreview'
import { brandIcons } from './brandIcons'
import { scrollToSection as scrollTo } from '../composables/scrollToSection'
import { spot } from '../composables/glassTilt'

const { t } = useI18n()
const { navLinks } = useContent()
const { toggle: toggleLocale } = useLocale()
const { theme, toggle: toggleTheme } = useTheme()
const cvPreview = useCvPreview()

const dialog = ref(null)
const input = ref(null)
const query = ref('')
const activeIndex = ref(0)

const commands = computed(() => [
  ...navLinks.value.map((link) => ({
    id: `nav-${link.id}`,
    label: link.name,
    hint: t('palette.jump'),
    icon: ArrowRight,
    run: () => scrollTo(link.id),
  })),
  {
    id: 'cv',
    label: t('palette.previewCv'),
    hint: t('palette.openResume'),
    icon: FileText,
    run: () => cvPreview.open(),
  },
  {
    id: 'email',
    label: t('palette.emailMe'),
    hint: profile.email,
    icon: Mail,
    run: () => {
      window.location.href = `mailto:${profile.email}`
    },
  },
  {
    id: 'whatsapp',
    label: t('palette.messageWhatsapp'),
    hint: profile.whatsapp,
    icon: brandIcons.WhatsApp,
    run: () => window.open(profile.whatsappUrl, '_blank', 'noopener'),
  },
  ...profile.socials.map((social) => ({
    id: `social-${social.name}`,
    label: social.name,
    hint: social.url.replace('https://', ''),
    icon: brandIcons[social.name],
    run: () => window.open(social.url, '_blank', 'noopener'),
  })),
  {
    id: 'theme',
    label: theme.value === 'dark' ? t('palette.toLight') : t('palette.toDark'),
    hint: t('palette.toggleTheme'),
    icon: SunMoon,
    run: () => toggleTheme(),
  },
  {
    id: 'language',
    label: t('palette.switchLanguage'),
    hint: t('palette.languageHint'),
    icon: Languages,
    run: () => toggleLocale(),
  },
])

const filtered = computed(() => {
  const q = query.value.trim().toLowerCase()
  if (!q) return commands.value
  return commands.value.filter(
    (cmd) => cmd.label.toLowerCase().includes(q) || cmd.hint?.toLowerCase().includes(q),
  )
})

watch(filtered, () => {
  activeIndex.value = 0
})

function openPalette() {
  query.value = ''
  activeIndex.value = 0
  dialog.value?.showModal()
  nextTick(() => input.value?.focus())
}

function closePalette() {
  dialog.value?.close()
}

function select(cmd) {
  if (!cmd) return
  closePalette()
  cmd.run()
}

function onKeydown(event) {
  if (event.key === 'ArrowDown') {
    event.preventDefault()
    activeIndex.value = (activeIndex.value + 1) % filtered.value.length
  } else if (event.key === 'ArrowUp') {
    event.preventDefault()
    activeIndex.value = (activeIndex.value - 1 + filtered.value.length) % filtered.value.length
  } else if (event.key === 'Enter') {
    event.preventDefault()
    select(filtered.value[activeIndex.value])
  }
}

function onGlobalKeydown(event) {
  const isShortcut = (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k'
  if (isShortcut) {
    event.preventDefault()
    openPalette()
  }
}

function onBackdropClick(event) {
  if (event.target === dialog.value) closePalette()
}

onMounted(() => window.addEventListener('keydown', onGlobalKeydown))
onUnmounted(() => window.removeEventListener('keydown', onGlobalKeydown))
</script>

<template>
  <button
    class="glass-card glass-fixed bottom-6 right-6 z-40 hidden items-center gap-2 rounded-full px-4 py-2.5 text-xs text-body hover:text-heading sm:flex"
    :aria-label="t('palette.open')"
    @click="openPalette"
    @pointermove="spot"
  >
    <Search :size="14" />
    {{ t('palette.button') }}
    <kbd class="glass-chip rounded-md px-1.5 py-0.5 font-sans text-[10px]">⌘K</kbd>
  </button>

  <dialog
    ref="dialog"
    class="w-full max-w-xl overflow-visible bg-transparent p-0 text-body backdrop:backdrop-blur-sm"
    @click="onBackdropClick"
  >
   <div class="glass-card glass-dense rounded-3xl" @pointermove="spot">
    <div class="flex items-center gap-3 border-b border-line/10 px-5 py-4">
      <Search :size="18" class="shrink-0 text-subtle" />
      <input
        ref="input"
        v-model="query"
        type="text"
        :placeholder="t('palette.placeholder')"
        class="w-full bg-transparent text-sm text-heading placeholder:text-muted focus:outline-none"
        @keydown="onKeydown"
      />
      <kbd class="glass-chip shrink-0 rounded-md px-1.5 py-0.5 text-[10px] text-body">esc</kbd>
    </div>

    <ul class="max-h-80 overflow-y-auto p-2">
      <li v-if="filtered.length === 0" class="px-3 py-6 text-center text-sm text-subtle">{{ t('palette.empty') }}</li>
      <li v-for="(cmd, index) in filtered" :key="cmd.id">
        <button
          type="button"
          class="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition"
          :class="index === activeIndex ? 'bg-accent-pink/10 text-heading' : 'text-body hover:bg-chip/5'"
          @mouseenter="activeIndex = index"
          @click="select(cmd)"
        >
          <component :is="cmd.icon" :size="16" class="shrink-0 text-accent-pink" />
          <span class="flex-1">{{ cmd.label }}</span>
          <span class="text-xs text-muted">{{ cmd.hint }}</span>
        </button>
      </li>
    </ul>
   </div>
  </dialog>
</template>

<style scoped>
dialog {
  margin: 10vh auto auto;
}
</style>
