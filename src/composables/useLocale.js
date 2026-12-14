import { nextTick, watchEffect } from 'vue'
import { i18n, LOCALES } from '../i18n'

const locale = i18n.global.locale

watchEffect(() => {
  document.documentElement.lang = locale.value
  localStorage.setItem('locale', locale.value)
})

export function useLocale() {
  function toggle() {
    const next = LOCALES[(LOCALES.indexOf(locale.value) + 1) % LOCALES.length]
    const root = document.documentElement
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (!document.startViewTransition || reduceMotion) {
      locale.value = next
      return
    }

    // The new language is revealed by a soft wipe sweeping down the screen (see style.css).
    root.dataset.langSwitch = ''
    const transition = document.startViewTransition(async () => {
      locale.value = next
      await nextTick()
    })
    transition.finished.finally(() => delete root.dataset.langSwitch)
  }

  return { locale, toggle }
}
