<script setup>
import { onMounted, onUnmounted, ref } from 'vue'
import * as THREE from 'three'
import { introActive } from '../composables/intro'

const canvas = ref(null)
let renderer, scene, camera, points, material, frame, visibilityObserver
let running = false
const pointer = { x: 0, y: 0 }
const eased = { x: 0, y: 0 }
const clock = new THREE.Clock()

const PARTICLE_COUNT = 950
// The big bang: every particle starts at the centre and flies out to its place.
const BANG_SECONDS = 2.2
const PALETTE = [0xec4899, 0xf472b6, 0xa855f7, 0x6366f1, 0xfce7f3].map((hex) => new THREE.Color(hex))

// Soft round points that drift and twinkle, with size and tint varying per particle.
const vertexShader = /* glsl */ `
  attribute float aSize;
  attribute float aPhase;
  attribute vec3 aColor;
  attribute float aSpeed;
  uniform float uBang;
  uniform float uTime;
  uniform float uPixelRatio;
  varying vec3 vColor;
  varying float vTwinkle;
  void main() {
    // Ease-out: a hard burst that settles into place. aSpeed staggers the arrivals.
    float t = clamp(uBang * aSpeed, 0.0, 1.0);
    float ease = 1.0 - pow(1.0 - t, 4.0);
    float heat = 1.0 - ease;
    vec3 p = mix(position * 0.02, position, ease);
    float drift = smoothstep(0.6, 1.0, ease);
    p.x += sin(uTime * 0.25 + aPhase * 6.2831) * 0.35 * drift;
    p.y += cos(uTime * 0.3 + aPhase * 12.566) * 0.45 * drift;
    p.z += sin(uTime * 0.2 + aPhase * 3.1415) * 0.3 * drift;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = aSize * (1.0 + 0.5 * heat) * uPixelRatio * (260.0 / -mv.z);
    // Newborn particles are white-hot and cool to their own colour as they fly out.
    vColor = mix(aColor, vec3(1.0, 0.92, 0.95), heat * heat);
    vTwinkle = 0.55 + 0.45 * sin(uTime * 1.1 + aPhase * 40.0);
  }
`
const fragmentShader = /* glsl */ `
  varying vec3 vColor;
  varying float vTwinkle;
  uniform float uFade;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float alpha = smoothstep(0.5, 0.0, d);
    alpha = alpha * alpha * 1.5;
    gl_FragColor = vec4(vColor, alpha * vTwinkle * uFade);
  }
`

function buildScene(width, height) {
  scene = new THREE.Scene()
  camera = new THREE.PerspectiveCamera(60, width / height, 0.1, 100)
  camera.position.z = 14

  const positions = new Float32Array(PARTICLE_COUNT * 3)
  const sizes = new Float32Array(PARTICLE_COUNT)
  const phases = new Float32Array(PARTICLE_COUNT)
  const colors = new Float32Array(PARTICLE_COUNT * 3)
  const speeds = new Float32Array(PARTICLE_COUNT)
  for (let i = 0; i < PARTICLE_COUNT; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 30
    positions[i * 3 + 1] = (Math.random() - 0.5) * 18
    positions[i * 3 + 2] = (Math.random() - 0.5) * 16
    // Mostly small points, a few large soft ones for depth.
    sizes[i] = Math.random() < 0.06 ? 0.55 + Math.random() * 0.45 : 0.18 + Math.random() * 0.26
    phases[i] = Math.random()
    speeds[i] = 0.72 + Math.random() * 0.28
    const color = PALETTE[Math.floor(Math.random() * PALETTE.length)]
    colors.set([color.r, color.g, color.b], i * 3)
  }

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1))
  geometry.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1))
  geometry.setAttribute('aColor', new THREE.BufferAttribute(colors, 3))
  geometry.setAttribute('aSpeed', new THREE.BufferAttribute(speeds, 1))

  material = new THREE.ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms: {
      uTime: { value: 0 },
      uFade: { value: 0 },
      uBang: { value: introActive ? 0 : 1 },
      uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
    },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  })

  points = new THREE.Points(geometry, material)
  scene.add(points)
}

function onResize() {
  const { clientWidth, clientHeight } = canvas.value.parentElement
  camera.aspect = clientWidth / clientHeight
  camera.updateProjectionMatrix()
  renderer.setSize(clientWidth, clientHeight)
}

function onPointerMove(event) {
  pointer.x = (event.clientX / window.innerWidth - 0.5) * 2
  pointer.y = (event.clientY / window.innerHeight - 0.5) * 2
}

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

function render() {
  const elapsed = clock.getElapsedTime()
  material.uniforms.uTime.value = reduceMotion ? 0 : elapsed
  // The bang plays once; without the intro (reduced motion) the field is simply there.
  const bang = introActive ? Math.min(elapsed / BANG_SECONDS, 1) : 1
  material.uniforms.uBang.value = bang
  material.uniforms.uFade.value = introActive ? Math.min(elapsed / 0.25, 1) : 1
  const settle = Math.pow(1 - bang, 3)

  // Ease toward the pointer so the parallax glides instead of snapping.
  eased.x += (pointer.x - eased.x) * 0.04
  eased.y += (pointer.y - eased.y) * 0.04
  points.rotation.y = elapsed * 0.02 + eased.x * 0.18 + settle * 0.5
  points.rotation.x = -eased.y * 0.1
  camera.position.z = 14 - settle * 1.5
  camera.position.x = eased.x * 0.8
  camera.position.y = -eased.y * 0.5
  camera.lookAt(scene.position)

  renderer.render(scene, camera)
}

function loop() {
  if (!running) return
  render()
  frame = requestAnimationFrame(loop)
}

function setRunning(next) {
  if (next === running) return
  running = next
  if (running) loop()
  else cancelAnimationFrame(frame)
}

// Stop drawing while the hero is off screen or the tab is hidden.
function onVisibilityChange() {
  setRunning(!document.hidden && heroVisible)
}
let heroVisible = true

onMounted(() => {
  const { clientWidth, clientHeight } = canvas.value.parentElement
  buildScene(clientWidth, clientHeight)

  renderer = new THREE.WebGLRenderer({ canvas: canvas.value, alpha: true, antialias: false })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.setSize(clientWidth, clientHeight)

  window.addEventListener('resize', onResize)
  window.addEventListener('pointermove', onPointerMove, { passive: true })
  document.addEventListener('visibilitychange', onVisibilityChange)

  visibilityObserver = new IntersectionObserver(([entry]) => {
    heroVisible = entry.isIntersecting
    onVisibilityChange()
  })
  visibilityObserver.observe(canvas.value)

  if (reduceMotion) render()
  else setRunning(true)
})

onUnmounted(() => {
  setRunning(false)
  visibilityObserver?.disconnect()
  window.removeEventListener('resize', onResize)
  window.removeEventListener('pointermove', onPointerMove)
  document.removeEventListener('visibilitychange', onVisibilityChange)
  points?.geometry.dispose()
  material?.dispose()
  renderer?.dispose()
})
</script>

<template>
  <canvas ref="canvas" class="absolute inset-0 h-full w-full"></canvas>
  <!-- The flash at the moment of the bang -->
  <div v-if="introActive" class="bang-flash pointer-events-none absolute left-1/2 top-1/2 h-[34vmin] w-[34vmin]" />
</template>

<style scoped>
.bang-flash {
  border-radius: 9999px;
  background: radial-gradient(circle, rgb(255 240 248 / 0.6), rgb(236 72 153 / 0.3) 30%, transparent 66%);
  transform: translate(-50%, -50%) scale(0);
  opacity: 0;
  animation: bang-flash 1.1s cubic-bezier(0.12, 0.7, 0.2, 1) 0.05s forwards;
}
@keyframes bang-flash {
  0% {
    transform: translate(-50%, -50%) scale(0.05);
    opacity: 0.8;
  }
  35% {
    opacity: 0.7;
  }
  100% {
    transform: translate(-50%, -50%) scale(1.5);
    opacity: 0;
  }
}
</style>
