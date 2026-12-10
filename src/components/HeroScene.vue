<script setup>
// Two tilted "message bus" rings orbiting the portrait: services (rounded blocks) ride the
// rings while small packets travel between them. It is a picture of what I build
// (event-driven services on RabbitMQ), not decoration. Hover a block to wake it, click it to
// fire a burst of packets.
import { onMounted, onUnmounted, ref, watch } from 'vue'
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { useTheme } from '../composables/useTheme'

const props = defineProps({
  // The element the rings orbit (the portrait). Read each frame, so layout shifts are followed.
  anchor: { default: null },
})

const { theme } = useTheme()
const canvas = ref(null)

const FOV = 40
const CAMERA_Z = 20
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches

// Ring definitions: radius is a fraction of the available space, tilt is in radians.
// Negative X tilt swings the near side of each ring below the portrait, clear of the face.
const RING_SPECS = [
  { scale: 0.7, tilt: [-1.1, 0, 0.3], blocks: 5, speed: 0.12, packets: 3 },
  { scale: 1, tilt: [-0.95, 0, -0.5], blocks: 4, speed: -0.08, packets: 3 },
]

let renderer, scene, camera, root, frame, resizeObserver, visibilityObserver
let rings = []
let packets = []
let pointer = { x: 0, y: 0, px: -999, py: -999 }
let hovered = null
let running = false
let lastTime = 0
let nextPulse = 0
let size = { w: 1, h: 1, ppu: 1 }

const palette = {
  fill: new THREE.Color(),
  edge: new THREE.Color(),
  accent: new THREE.Color(),
  track: new THREE.Color(),
}

const tubeMaterial = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.4 })
const blockMaterial = new THREE.MeshStandardMaterial({ roughness: 0.55, metalness: 0.1 })
const packetMaterial = new THREE.MeshBasicMaterial()
const packetGeometry = new THREE.SphereGeometry(0.022, 12, 12)

function cssColor(name) {
  const [r, g, b] = getComputedStyle(document.documentElement).getPropertyValue(name).trim().split(/\s+/)
  return new THREE.Color(`rgb(${r}, ${g}, ${b})`)
}

function applyPalette() {
  palette.fill.copy(cssColor('--color-panel'))
  palette.edge.copy(cssColor('--color-accent'))
  palette.accent.copy(cssColor('--color-accent'))
  palette.track.copy(cssColor('--color-line'))
  // The panel colour is near-black on dark; lift the blocks so they read against the page.
  if (theme.value === 'dark') palette.fill.lerp(new THREE.Color(0xffffff), 0.1)
  blockMaterial.color.copy(palette.fill)
  tubeMaterial.color.copy(palette.accent)
  packetMaterial.color.copy(palette.accent)
  rings.forEach((ring) =>
    ring.blocks.forEach((block) => block.edges.material.color.copy(palette.edge)),
  )
}

function buildRing(spec) {
  const group = new THREE.Group()
  group.rotation.set(...spec.tilt)

  const tube = new THREE.Mesh(new THREE.TorusGeometry(1, 0.003, 8, 200), tubeMaterial)
  group.add(tube)

  const blockGeometry = new RoundedBoxGeometry(0.1, 0.1, 0.1, 3, 0.02)
  // The rounded mesh has no sharp edges to outline, so outline a plain box of the same size.
  const edgeGeometry = new THREE.EdgesGeometry(new THREE.BoxGeometry(0.104, 0.104, 0.104))

  const blocks = Array.from({ length: spec.blocks }, (_, i) => {
    const mesh = new THREE.Mesh(blockGeometry, blockMaterial)
    const edges = new THREE.LineSegments(edgeGeometry, new THREE.LineBasicMaterial({ transparent: true }))
    mesh.add(edges)
    group.add(mesh)
    return { mesh, edges, angle: (i / spec.blocks) * Math.PI * 2 + Math.random() * 0.4, activity: 0 }
  })

  root.add(group)
  return { group, spec, blocks, radius: 1 }
}

function spawnPacket(ring, fromAngle) {
  const mesh = new THREE.Mesh(packetGeometry, packetMaterial)
  ring.group.add(mesh)
  packets.push({ mesh, ring, angle: fromAngle, life: 0 })
}

function pulse() {
  const ring = rings[Math.floor(Math.random() * rings.length)]
  const block = ring.blocks[Math.floor(Math.random() * ring.blocks.length)]
  block.activity = 1
  spawnPacket(ring, block.angle)
}

function layout() {
  const parent = canvas.value.parentElement
  size.w = parent.clientWidth
  size.h = parent.clientHeight
  renderer.setSize(size.w, size.h, false)
  camera.aspect = size.w / size.h
  camera.updateProjectionMatrix()
  size.ppu = size.h / (2 * Math.tan((FOV * Math.PI) / 360) * CAMERA_Z)
  place()
  if (!running) draw()
}

// Centre the rings on the portrait and size them to the room around it.
function place() {
  const el = props.anchor
  if (!el) return
  const rect = el.getBoundingClientRect()
  const host = canvas.value.getBoundingClientRect()
  const cx = rect.left + rect.width / 2 - host.left
  const cy = rect.top + rect.height / 2 - host.top
  root.position.set((cx - size.w / 2) / size.ppu, -(cy - size.h / 2) / size.ppu, 0)

  // Blocks on the far side of a ring would draw over the face, so fade the canvas out over the head.
  const mask = canvas.value.style
  mask.setProperty('--mx', `${cx}px`)
  mask.setProperty('--my', `${cy - rect.height * 0.18}px`)
  mask.setProperty('--rx', `${rect.width * 0.3}px`)
  mask.setProperty('--ry', `${rect.height * 0.27}px`)

  const room = Math.min(cx, size.w - cx) * 0.94
  const outer = Math.min(rect.width * 0.88, room) / size.ppu
  rings.forEach((ring) => {
    ring.radius = outer * ring.spec.scale
    ring.group.scale.setScalar(ring.radius)
  })
}

function update(dt, time) {
  const tiltX = pointer.y * 0.18
  const tiltY = pointer.x * 0.28
  root.rotation.x += (tiltX - root.rotation.x) * 0.05
  root.rotation.y += (tiltY - root.rotation.y) * 0.05

  // Which block is the pointer closest to (in screen space)?
  let nearest = null
  let nearestDist = 34
  const v = new THREE.Vector3()

  rings.forEach((ring) => {
    ring.blocks.forEach((block) => {
      if (!reduceMotion) block.angle += ring.spec.speed * dt
      block.mesh.position.set(Math.cos(block.angle), Math.sin(block.angle), 0)
      block.mesh.scale.setScalar(1 + block.activity * 0.35)
      block.mesh.rotation.z = block.angle
      block.mesh.rotation.x += dt * (0.2 + block.activity * 1.4)

      block.mesh.getWorldPosition(v)
      v.project(camera)
      const sx = (v.x * 0.5 + 0.5) * size.w
      const sy = (-v.y * 0.5 + 0.5) * size.h
      const d = Math.hypot(sx - pointer.px, sy - pointer.py)
      if (d < nearestDist) {
        nearestDist = d
        nearest = block
      }
    })
  })

  hovered = nearest
  document.body.style.cursor = hovered ? 'pointer' : ''

  rings.forEach((ring) =>
    ring.blocks.forEach((block) => {
      const target = block === hovered ? 1 : 0
      block.activity += (target - block.activity) * Math.min(dt * (target ? 8 : 1.6), 1)
      block.edges.material.opacity = 0.8 + block.activity * 0.2
    }),
  )

  packets = packets.filter((packet) => {
    packet.life += dt
    packet.angle += Math.sign(packet.ring.spec.speed) * dt * 0.9
    packet.mesh.position.set(Math.cos(packet.angle), Math.sin(packet.angle), 0)
    const alive = packet.life < 4.5
    packet.mesh.scale.setScalar(Math.min(packet.life * 3, 1) * (alive ? Math.min((4.5 - packet.life) * 2, 1) : 0))
    if (!alive) {
      packet.ring.group.remove(packet.mesh)
    }
    return alive
  })

  if (!reduceMotion && time > nextPulse) {
    pulse()
    nextPulse = time + 1.1 + Math.random() * 1.4
  }
}

function draw() {
  renderer.render(scene, camera)
}

function tick(now) {
  if (!running) return
  const time = now / 1000
  const dt = Math.min(time - lastTime, 0.05)
  lastTime = time
  place()
  update(dt, time)
  draw()
  frame = requestAnimationFrame(tick)
}

function start() {
  if (running || reduceMotion) return
  running = true
  lastTime = performance.now() / 1000
  frame = requestAnimationFrame(tick)
}

function stop() {
  running = false
  cancelAnimationFrame(frame)
}

function onPointerMove(event) {
  const host = canvas.value.getBoundingClientRect()
  pointer.px = event.clientX - host.left
  pointer.py = event.clientY - host.top
  pointer.x = (event.clientX / window.innerWidth - 0.5) * 2
  pointer.y = (event.clientY / window.innerHeight - 0.5) * 2
}

function onClick() {
  if (!hovered) return
  const ring = rings.find((r) => r.blocks.includes(hovered))
  for (let i = 0; i < 6; i++) spawnPacket(ring, hovered.angle + i * 0.18)
}

function onVisibility() {
  if (document.hidden) stop()
  else if (visibleInViewport) start()
}

let visibleInViewport = true

onMounted(() => {
  renderer = new THREE.WebGLRenderer({ canvas: canvas.value, alpha: true, antialias: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))

  scene = new THREE.Scene()
  camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 100)
  camera.position.z = CAMERA_Z
  root = new THREE.Group()
  scene.add(root)
  scene.add(new THREE.AmbientLight(0xffffff, 1.1))
  const key = new THREE.DirectionalLight(0xffffff, 2.2)
  key.position.set(4, 6, 8)
  scene.add(key)

  rings = RING_SPECS.map(buildRing)
  applyPalette()
  layout()
  nextPulse = 0.8

  resizeObserver = new ResizeObserver(layout)
  resizeObserver.observe(canvas.value.parentElement)
  visibilityObserver = new IntersectionObserver(([entry]) => {
    visibleInViewport = entry.isIntersecting
    if (visibleInViewport) start()
    else stop()
  })
  visibilityObserver.observe(canvas.value.parentElement)

  window.addEventListener('pointermove', onPointerMove, { passive: true })
  window.addEventListener('click', onClick)
  document.addEventListener('visibilitychange', onVisibility)
  start()
})

watch(theme, () => {
  // The theme attribute is set in a watcher of its own; wait a tick so the CSS vars have flipped.
  requestAnimationFrame(() => {
    applyPalette()
    if (!running) draw()
  })
})
watch(() => props.anchor, () => canvas.value && layout())

onUnmounted(() => {
  stop()
  document.body.style.cursor = ''
  resizeObserver?.disconnect()
  visibilityObserver?.disconnect()
  window.removeEventListener('pointermove', onPointerMove)
  window.removeEventListener('click', onClick)
  document.removeEventListener('visibilitychange', onVisibility)
  scene?.traverse((object) => {
    if (object.geometry) object.geometry.dispose()
  })
  packetGeometry.dispose()
  scene?.traverse((object) => {
    if (object.isLineSegments) object.material.dispose()
  })
  tubeMaterial.dispose()
  blockMaterial.dispose()
  packetMaterial.dispose()
  renderer?.dispose()
})
</script>

<template>
  <canvas
    ref="canvas"
    class="head-mask pointer-events-none absolute inset-0 z-20 h-full w-full"
    aria-hidden="true"
  ></canvas>
</template>

<style scoped>
.head-mask {
  -webkit-mask-image: radial-gradient(ellipse var(--rx) var(--ry) at var(--mx) var(--my), transparent 80%, #000 100%);
  mask-image: radial-gradient(ellipse var(--rx) var(--ry) at var(--mx) var(--my), transparent 80%, #000 100%);
}
</style>
