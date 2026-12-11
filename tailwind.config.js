/** @type {import('tailwindcss').Config} */

// Reads a CSS variable holding "R G B" (space-separated) so Tailwind's
// opacity modifiers (e.g. bg-panel/60) keep working across themes.
function themedColor(variable) {
  return ({ opacityValue }) =>
    opacityValue === undefined ? `rgb(var(${variable}))` : `rgb(var(${variable}) / ${opacityValue})`
}

export default {
  content: ['./index.html', './src/**/*.{vue,js}'],
  theme: {
    extend: {
      screens: {
        // Laptop screens that are wide but not tall: the layout tightens so a section still fits.
        short: { raw: '(min-width: 768px) and (max-height: 820px)' },
      },
      colors: {
        ink: themedColor('--color-ink'),
        surface: themedColor('--color-surface'),
        panel: themedColor('--color-panel'),
        heading: themedColor('--color-heading'),
        body: themedColor('--color-body'),
        muted: themedColor('--color-muted'),
        subtle: themedColor('--color-subtle'),
        faint: themedColor('--color-faint'),
        line: themedColor('--color-line'),
        chip: themedColor('--color-chip'),
        accent: {
          pink: '#ec4899',
          text: themedColor('--color-accent-text'),
        },
      },
      fontFamily: {
        sans: ['"Inter"', 'system-ui', 'sans-serif'],
        display: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
      },
      keyframes: {
        breathe: {
          '0%, 100%': { transform: 'scale(1)', opacity: 0.9 },
          '50%': { transform: 'scale(1.08)', opacity: 1 },
        },
      },
      animation: {
        breathe: 'breathe 5s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
