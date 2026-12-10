// First-load intro: the hero's pieces appear one by one while scrolling is locked.
// `html[data-intro]` drives the CSS in style.css; it is removed once the show is over.
const DURATION_MS = 3600
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

export const introActive = !reduceMotion

// Call before the app mounts, so the hidden state is there from the first paint.
export function startIntro() {
  if (!introActive) return
  const root = document.documentElement
  // Browsers restore the previous scroll position on reload; the show always starts at the top.
  history.scrollRestoration = 'manual'
  window.scrollTo(0, 0)
  root.dataset.intro = 'play'
  setTimeout(() => delete root.dataset.intro, DURATION_MS)
}
