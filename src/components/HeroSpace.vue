<script setup>
// An astronaut (public/img/astronaut.svg) floating across the hero and a small inline-SVG rocket
// that launches diagonally up and off the top, on a loop.
</script>

<template>
  <div class="pointer-events-none absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
    <!-- Astronaut (public/img/astronaut.svg): drifts along the bottom of the hero from the left edge to the right edge, bobbing and slowly tumbling -->
    <div style="--d: 2.6s" class="intro-item absolute -left-48 bottom-[3%] w-16 sm:w-20 md:bottom-[6%] md:w-24 lg:w-28 short:bottom-[4%] short:w-20">
      <div class="astro-cross">
        <img :src="`./img/astronaut.svg`" alt="" width="3143" height="4192" class="space-float" />
      </div>
    </div>

    <!-- Rocket: launches from between the text and the portrait, diagonally up and off the top, then a pause -->
    <div style="--d: 2.9s" class="intro-item absolute left-[44%] top-[84%] w-8 sm:w-10 md:w-12 lg:w-14">
      <div class="rocket-fly">
        <div class="rotate-45">
          <svg class="space-drift" viewBox="0 0 120 210" fill="none" xmlns="http://www.w3.org/2000/svg" stroke-linejoin="round" stroke-linecap="round">
            <defs>
              <linearGradient id="rocket-body" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stop-color="#ffffff" />
                <stop offset="0.62" stop-color="#ffffff" />
                <stop offset="0.62" stop-color="#ddd6f3" />
                <stop offset="1" stop-color="#ddd6f3" />
              </linearGradient>
              <linearGradient id="rocket-flame" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stop-color="#fde047" />
                <stop offset="0.55" stop-color="#fb923c" />
                <stop offset="1" stop-color="#ef4444" />
              </linearGradient>
            </defs>

            <g class="rocket-flame" stroke="#2e1b3f" stroke-width="4">
              <path d="M42 142 C36 170 52 192 60 204 C68 192 84 170 78 142 Z" fill="url(#rocket-flame)" />
              <path d="M51 144 C48 160 56 172 60 180 C64 172 72 160 69 144 Z" fill="#fef08a" stroke-width="0" />
            </g>
            <g stroke="#2e1b3f" stroke-width="5">
              <path d="M31 100 C14 108 6 126 6 152 L32 130 Z" fill="#f0457f" />
              <path d="M89 100 C106 108 114 126 114 152 L88 130 Z" fill="#c22461" />
              <path d="M60 6 C94 36 100 86 93 132 L27 132 C20 86 26 36 60 6 Z" fill="url(#rocket-body)" />
              <path d="M60 6 C74 18 84 36 88 56 L32 56 C36 36 46 18 60 6 Z" fill="#f0457f" />
              <circle cx="60" cy="90" r="18" fill="#f0457f" />
              <circle cx="60" cy="90" r="11" fill="#67e8f9" stroke-width="3" />
              <rect x="43" y="130" width="34" height="13" rx="5" fill="#3b82f6" />
            </g>
            <path d="M55 86 C56 83 59 82 62 82" stroke="#ffffff" stroke-width="3" opacity="0.8" />
          </svg>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
svg,
img {
  display: block;
  width: 100%;
  height: auto;
  overflow: visible;
  filter: drop-shadow(0 10px 18px rgb(0 0 0 / 0.3));
}

/* Across the hero, left to right, on a lazy wave. The 14rem offset matches the starting -left-48
   plus the astronaut's own width so it fully leaves the screen before the loop restarts. */
.astro-cross {
  animation: astro-cross 42s linear 3.2s infinite backwards;
}
@keyframes astro-cross {
  0% {
    transform: translate(0, 10px);
  }
  25% {
    transform: translate(calc(25vw + 4rem), -6px);
  }
  50% {
    transform: translate(calc(50vw + 8rem), 24px);
  }
  75% {
    transform: translate(calc(75vw + 12rem), -2px);
  }
  100% {
    transform: translate(calc(100vw + 16rem), 14px);
  }
}

.space-float {
  animation: space-float 6s ease-in-out infinite;
}
@keyframes space-float {
  0%,
  100% {
    transform: translateY(0) rotate(-8deg);
  }
  50% {
    transform: translateY(-14px) rotate(8deg);
  }
}

/* One launch every 16 seconds: a slow start, then it accelerates up and to the right, off screen. */
.rocket-fly {
  animation: rocket-fly 16s cubic-bezier(0.5, 0, 0.9, 0.6) 4s infinite backwards;
  opacity: 0;
}
@keyframes rocket-fly {
  0% {
    transform: translate(0, 0);
    opacity: 0;
  }
  3% {
    opacity: 1;
  }
  38% {
    transform: translate(115vh, -115vh);
    opacity: 1;
  }
  39%,
  100% {
    transform: translate(115vh, -115vh);
    opacity: 0;
  }
}

.space-drift {
  animation: space-drift 0.5s ease-in-out infinite alternate;
}
@keyframes space-drift {
  from {
    transform: translateX(-1px);
  }
  to {
    transform: translateX(1px);
  }
}

.rocket-flame {
  transform-box: fill-box;
  transform-origin: 50% 0;
  animation: flame 0.16s ease-in-out infinite alternate;
}
@keyframes flame {
  from {
    transform: scaleY(0.85) scaleX(0.92);
  }
  to {
    transform: scaleY(1.15) scaleX(1.05);
  }
}

@media (prefers-reduced-motion: reduce) {
  .astro-cross,
  .space-float,
  .space-drift,
  .rocket-flame {
    animation: none;
  }
  /* Parked where they are visible: the astronaut towards the right, the rocket part-way up. */
  .astro-cross {
    transform: translateX(calc(100vw - 14rem));
  }
  .rocket-fly {
    animation: none;
    opacity: 1;
    transform: translate(20vh, -20vh);
  }
}
</style>
