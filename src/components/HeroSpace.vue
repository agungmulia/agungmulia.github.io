<script setup>
// An astronaut floating across the hero and a small rocket that launches diagonally up and off the
// top, on a loop. Both are inline SVG, drawn as flat cartoons with thick dark outlines.
</script>

<template>
  <div class="pointer-events-none absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
    <!-- Astronaut: drifts along the bottom of the hero from the left edge to the right edge, bobbing and slowly tumbling -->
    <div style="--d: 2.6s" class="intro-item absolute -left-48 bottom-[2%] w-20 sm:w-24 md:bottom-[3%] md:w-28 lg:w-32 short:bottom-[1%] short:w-24">
      <div class="astro-cross">
        <svg class="space-float" viewBox="0 0 230 255" fill="none" xmlns="http://www.w3.org/2000/svg" stroke-linejoin="round" stroke-linecap="round">
          <defs>
            <!-- Hard-edged shading, the flat cartoon way: white on the lit side, lavender on the other -->
            <linearGradient id="suit" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stop-color="#ffffff" />
              <stop offset="0.58" stop-color="#ffffff" />
              <stop offset="0.58" stop-color="#ddd6f3" />
              <stop offset="1" stop-color="#ddd6f3" />
            </linearGradient>
            <radialGradient id="visor" cx="0.3" cy="0.25" r="1">
              <stop offset="0" stop-color="#4a2368" />
              <stop offset="0.5" stop-color="#2a1340" />
              <stop offset="1" stop-color="#120a1f" />
            </radialGradient>
          </defs>

          <g transform="rotate(-10 115 140)" stroke="#2e1b3f" stroke-width="5.5">
            <!-- backpack -->
            <rect x="78" y="136" width="76" height="62" rx="14" fill="#cfc6ee" />

            <!-- legs: outline underneath, white on top -->
            <path d="M96 200 C92 216 80 224 68 222" stroke-width="29" />
            <path d="M128 200 C138 214 148 224 158 230" stroke-width="29" />
            <path d="M96 200 C92 216 80 224 68 222" stroke="#ffffff" stroke-width="18" />
            <path d="M128 200 C138 214 148 224 158 230" stroke="#ffffff" stroke-width="18" />
            <!-- boots -->
            <rect x="48" y="212" width="28" height="24" rx="10" fill="#ddd6f3" transform="rotate(-18 62 224)" />
            <g transform="rotate(38 166 236)">
              <rect x="150" y="222" width="34" height="28" rx="11" fill="#ffffff" />
              <path d="M160 230 V244 M167 230 V244 M174 230 V244" stroke-width="3.5" />
            </g>

            <!-- torso -->
            <path d="M84 144 C84 136 96 132 115 132 C134 132 146 136 146 144 L148 184 C148 200 134 208 115 208 C96 208 82 200 82 184 Z" fill="url(#suit)" />
            <path d="M83 178 C100 185 130 185 147 178" stroke-width="5.5" />
            <rect x="94" y="152" width="42" height="28" rx="9" fill="#f4f1ff" />
            <circle cx="125" cy="165" r="5" fill="#3b82f6" stroke-width="2.5" />
            <path d="M102 157 L108 166 L102 175" stroke-width="2.8" />

            <!-- arms: left one raised towards the helmet, right one stretched out -->
            <path d="M86 150 C62 156 44 138 50 110" stroke-width="28" />
            <path d="M86 150 C62 156 44 138 50 110" stroke="#ffffff" stroke-width="17" />
            <ellipse cx="50" cy="100" rx="12" ry="14" fill="#ffffff" transform="rotate(-12 50 100)" />
            <path d="M144 150 C162 158 176 158 188 150" stroke-width="28" />
            <path d="M144 150 C162 158 176 158 188 150" stroke="#ddd6f3" stroke-width="17" />
            <ellipse cx="194" cy="148" rx="14" ry="11" fill="#ddd6f3" transform="rotate(-20 194 148)" />

            <!-- helmet: shell with ear caps, a big visor inside -->
            <rect x="46" y="70" width="18" height="34" rx="9" fill="#ffffff" />
            <rect x="166" y="70" width="18" height="34" rx="9" fill="#ddd6f3" />
            <circle cx="115" cy="86" r="64" fill="url(#suit)" />
            <path d="M68 50 C86 30 144 30 162 50" stroke-width="4" />
            <ellipse cx="115" cy="94" rx="52" ry="45" fill="url(#visor)" />
          </g>

          <!-- gloss on the visor -->
          <g transform="rotate(-10 115 140)">
            <path d="M138 64 C154 68 160 86 156 104" stroke="#ffffff" stroke-width="8" opacity="0.72" />
            <path d="M146 118 C143 124 138 128 132 129" stroke="#ffffff" stroke-width="5" opacity="0.45" />
            <path d="M78 76 C81 68 88 62 96 61" stroke="#ffffff" stroke-width="5" opacity="0.42" />
            <circle cx="86" cy="90" r="4" fill="#ffffff" opacity="0.6" />
          </g>
        </svg>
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
svg {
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
