// Pointer tilt and specular spot for `.glass-card` surfaces.
export function tilt(event) {
  const card = event.currentTarget
  const rect = card.getBoundingClientRect()
  const x = (event.clientX - rect.left) / rect.width
  const y = (event.clientY - rect.top) / rect.height
  // Wide cards tilt less, so a full-width row doesn't swing.
  const k = Math.min(1, 380 / rect.width)
  card.style.transform = `perspective(700px) rotateX(${(0.5 - y) * 14 * k}deg) rotateY(${(x - 0.5) * 14 * k}deg) scale3d(${1 + 0.02 * k}, ${1 + 0.02 * k}, 1)`
  card.style.setProperty('--mx', `${x * 100}%`)
  card.style.setProperty('--my', `${y * 100}%`)
}

// Specular spot only, for surfaces that should not tilt (the search palette).
export function spot(event) {
  const el = event.currentTarget
  const rect = el.getBoundingClientRect()
  el.style.setProperty('--mx', `${((event.clientX - rect.left) / rect.width) * 100}%`)
  el.style.setProperty('--my', `${((event.clientY - rect.top) / rect.height) * 100}%`)
}

export function resetTilt(event) {
  event.currentTarget.style.transform = ''
}
