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
          // Text/border accent: brighter on dark, deeper on light so small text stays AA.
          pink: themedColor('--color-accent'),
          // Fills that carry white text (buttons).
          solid: '#db2777',
          deep: '#be185d',
        },
      },
      fontFamily: {
        sans: ['"Inter"', 'system-ui', 'sans-serif'],
        display: ['"Bricolage Grotesque"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
