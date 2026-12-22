/** @type {import('tailwindcss').Config} */

// Colours that flip with the theme are defined as CSS variables in
// src/styles/index.css. The <alpha-value> placeholder keeps opacity modifiers
// such as `bg-ink-900/70` and `border-white/10` working in both themes.
const v = (name) => `rgb(var(${name}) / <alpha-value>)`;

export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          950: v('--ink-950'),
          900: v('--ink-900'),
          850: v('--ink-850'),
          800: v('--ink-800'),
          750: v('--ink-750'),
          700: v('--ink-700'),
          600: v('--ink-600'),
          500: v('--ink-500'),
        },
        mist: {
          50: v('--mist-50'),
          100: v('--mist-100'),
          200: v('--mist-200'),
          300: v('--mist-300'),
          400: v('--mist-400'),
          500: v('--mist-500'),
          600: v('--mist-600'),
        },
        // Overrides Tailwind's white so translucent white surfaces (borders,
        // subtle fills) read as translucent ink in light mode.
        white: v('--tint'),
        // Light accent shades are used almost exclusively for text and tinted
        // labels, so they darken in light mode for contrast. 400–600 stay
        // fixed: they are the solid fills of buttons, bars and badges.
        cyan: {
          100: v('--c-cyan-100'),
          200: v('--c-cyan-200'),
          300: v('--c-cyan-300'),
          400: '#4de6f2',
          500: '#22d3ee',
          600: '#0ea5c4',
        },
        lime: {
          100: v('--c-lime-100'),
          200: v('--c-lime-200'),
          300: v('--c-lime-300'),
          400: '#bff257',
          500: '#a3e635',
          600: '#7fc21f',
        },
        amber: {
          100: v('--c-amber-100'),
          200: v('--c-amber-200'),
          300: v('--c-amber-300'),
          400: '#fbbf24',
          500: '#f59e0b',
        },
        rose: {
          100: v('--c-rose-100'),
          200: v('--c-rose-200'),
          300: v('--c-rose-300'),
          400: '#fb7185',
          500: '#f43f5e',
        },
        violet: {
          100: v('--c-violet-100'),
          200: v('--c-violet-200'),
          300: v('--c-violet-300'),
          400: '#a78bfa',
          500: '#8b5cf6',
        },
        sky: {
          100: v('--c-sky-300'),
          200: v('--c-sky-300'),
          300: v('--c-sky-300'),
          400: '#38bdf8',
          500: '#0ea5e9',
        },
      },
      fontFamily: {
        display: ['"Space Grotesk Variable"', 'Space Grotesk', 'system-ui', 'sans-serif'],
        sans: ['"Inter Variable"', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono Variable"', '"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      fontSize: {
        '2xs': ['0.6875rem', { lineHeight: '1rem' }],
      },
      boxShadow: {
        panel: 'var(--shadow-panel)',
        lift: 'var(--shadow-lift)',
      },
      borderRadius: {
        xl: '0.875rem',
        '2xl': '1.125rem',
        '3xl': '1.5rem',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        'pulse-soft': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.55' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-4px)' },
        },
        'spin-slow': {
          to: { transform: 'rotate(360deg)' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.35s cubic-bezier(0.2, 0.7, 0.2, 1) both',
        shimmer: 'shimmer 2.2s linear infinite',
        'pulse-soft': 'pulse-soft 2.4s ease-in-out infinite',
        float: 'float 4s ease-in-out infinite',
        'spin-slow': 'spin-slow 14s linear infinite',
      },
    },
  },
  plugins: [],
};
