import { ref, watch, nextTick } from 'vue'

const STORAGE_KEY = 'theme'

// The FOUC-prevention script in index.html already set this before Vue mounted.
const theme = ref(document.documentElement.dataset.theme === 'light' ? 'light' : 'dark')

watch(theme, (value) => {
  document.documentElement.dataset.theme = value
  localStorage.setItem(STORAGE_KEY, value)
})

// Where the circular reveal starts: the theme button, or the screen centre if it is not on screen.
function revealOrigin() {
  const rect = document.querySelector('[data-theme-toggle]')?.getBoundingClientRect()
  return rect
    ? { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
    : { x: window.innerWidth / 2, y: window.innerHeight / 2 }
}

export function useTheme() {
  function toggle() {
    const next = theme.value === 'dark' ? 'light' : 'dark'
    const root = document.documentElement
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (!document.startViewTransition || reduceMotion) {
      theme.value = next
      return
    }

    // Going to dark, the dark theme grows out of the button. Going to light, the dark theme
    // retracts into the button and uncovers the light one. The edge is feathered, not hard.
    const { x, y } = revealOrigin()
    const feather = 160
    const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y)) + feather
    const toLight = next === 'light'

    root.style.setProperty('--tx', `${x}px`)
    root.style.setProperty('--ty', `${y}px`)
    root.dataset.themeSwitch = toLight ? 'to-light' : 'to-dark'
    const transition = document.startViewTransition(async () => {
      root.dataset.theme = next
      theme.value = next
      await nextTick()
    })

    transition.ready.then(() => {
      root.animate(
        { '--r': toLight ? [`${radius}px`, '0px'] : ['0px', `${radius}px`] },
        {
          duration: 1000,
          easing: 'cubic-bezier(0.65, 0, 0.35, 1)',
          pseudoElement: toLight ? '::view-transition-old(root)' : '::view-transition-new(root)',
        },
      )
    })
    transition.finished.finally(() => delete root.dataset.themeSwitch)
  }

  return { theme, toggle }
}
