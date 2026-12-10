<script setup>
// Pure CSS depth behind and in front of the portrait: two tilted rings with dots travelling
// round them, plus tech chips at different depths that shift with the pointer. The back layer
// draws the far half of each ring and the chips behind the figure; the front layer draws the
// near half and the chips in front, so the portrait sits inside the orbit.
defineProps({
  front: { type: Boolean, default: false },
  chips: { type: Array, required: true },
})

const rings = [
  { size: '112%', spin: '36s', dots: [0, 140, 250] },
  { size: '146%', spin: '58s', dots: [60, 200], reverse: true },
]
</script>

<template>
  <div class="pointer-events-none absolute inset-0" :class="front ? 'z-20' : 'z-0'" aria-hidden="true">
    <div
      v-for="ring in rings"
      :key="ring.size"
      class="orbit-clip"
      :class="front ? 'orbit-clip-front' : 'orbit-clip-back'"
    >
      <div
        class="orbit-ring"
        :style="{ '--size': ring.size, '--spin': ring.spin, '--dir': ring.reverse ? 'reverse' : 'normal' }"
      >
        <span v-for="angle in ring.dots" :key="angle" class="orbit-dot" :style="{ '--r': `${angle}deg` }" />
      </div>
    </div>

    <span
      v-for="chip in chips.filter((c) => c.front === front)"
      :key="chip.label"
      class="orbit-chip"
      :style="{ ...chip.pos, '--d': chip.depth }"
    >
      {{ chip.label }}
    </span>
  </div>
</template>

<style scoped>
.orbit-clip {
  position: absolute;
  inset: 0;
}
.orbit-clip-back {
  clip-path: inset(0 -50% 50% -50%);
}
.orbit-clip-front {
  clip-path: inset(50% -50% 0 -50%);
}

.orbit-ring {
  position: absolute;
  left: 50%;
  top: 50%;
  width: min(var(--size), calc(100vw - 2rem));
  aspect-ratio: 1;
  border: 1px solid rgb(var(--color-accent) / 0.5);
  border-radius: 50%;
  transform: translate(-50%, -50%) perspective(900px) rotateX(62deg) rotateZ(0deg);
  animation: orbit-spin var(--spin) linear infinite var(--dir);
}

.orbit-dot {
  position: absolute;
  inset: 0;
  transform: rotate(var(--r));
}
.orbit-dot::after {
  content: '';
  position: absolute;
  top: 0;
  left: 50%;
  width: 8px;
  height: 8px;
  margin: -4px 0 0 -4px;
  border-radius: 50%;
  background: rgb(var(--color-accent));
}

@keyframes orbit-spin {
  to {
    transform: translate(-50%, -50%) perspective(900px) rotateX(62deg) rotateZ(360deg);
  }
}

.orbit-chip {
  position: absolute;
  padding: 0.25rem 0.625rem;
  border: 1px solid rgb(var(--color-line) / 0.15);
  border-radius: 0.375rem;
  background: rgb(var(--color-panel));
  color: rgb(var(--color-body));
  font-size: 0.75rem;
  line-height: 1.25rem;
  white-space: nowrap;
  transform: translate3d(calc(var(--px, 0) * var(--d) * 1px), calc(var(--py, 0) * var(--d) * 1px), 0);
  transition: transform 0.35s ease-out;
}

@media (prefers-reduced-motion: reduce) {
  .orbit-ring {
    animation: none;
  }
  .orbit-chip {
    transition: none;
  }
}
</style>
