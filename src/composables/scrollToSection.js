/**
 * Smooth-scrolls so the whole section sits below the fixed navbar. A section shorter than the
 * visible area is centred in it; a taller one starts right under the navbar.
 */
export function scrollToSection(id) {
  const el = document.getElementById(id)
  if (!el) return

  // Bottom edge of the floating navbar, so the gap above it counts too.
  const navHeight = document.querySelector('header nav')?.getBoundingClientRect().bottom ?? 64
  const visible = window.innerHeight - navHeight
  const top = el.getBoundingClientRect().top + window.scrollY
  const spare = Math.max(visible - el.offsetHeight, 0)

  window.scrollTo({ top: Math.max(top - navHeight - spare / 2, 0), behavior: 'smooth' })
}
