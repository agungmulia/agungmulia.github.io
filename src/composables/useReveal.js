import { onMounted, onUnmounted } from 'vue'

/**
 * Adds `.in-view` to any element with a `data-reveal` attribute while it is on screen, and
 * removes it once it leaves, so the animation replays on every pass.
 * Pair with the `[data-reveal]` CSS in style.css.
 */
export function useReveal() {
  let observer

  onMounted(() => {
    observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          entry.target.classList.toggle('in-view', entry.isIntersecting)
        }
      },
      { rootMargin: '0px 0px -10% 0px' },
    )

    document.querySelectorAll('[data-reveal]').forEach((el) => observer.observe(el))
  })

  onUnmounted(() => observer?.disconnect())
}
