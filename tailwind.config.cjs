/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  darkMode: 'class',
  theme: {
    extend: {
      // Typography System
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['Fira Code', 'Consolas', 'Monaco', 'ui-monospace', 'monospace'],
      },
      fontSize: {
        '2xs': ['0.625rem', { lineHeight: '0.75rem' }],
        '3xl': ['1.875rem', { lineHeight: '2.25rem' }],
        '4xl': ['2.25rem', { lineHeight: '2.5rem' }],
        '5xl': ['3rem', { lineHeight: '3.5rem' }],
      },
      lineHeight: {
        'extra-loose': '2.5',
        '12': '3rem',
      },
      // Enhanced Color System
      colors: {
        primary: {
          50: '#eff6ff',   // Very light blue
          100: '#dbeafe',  // Light blue
          200: '#bfdbfe',  // Light blue
          300: '#93c5fd',  // Medium light blue
          400: '#60a5fa',  // Medium blue
          500: '#3b82f6',  // Standard blue (main primary)
          600: '#2563eb',  // Darker blue
          700: '#1d4ed8',  // Dark blue
          800: '#1e40af',  // Very dark blue
          900: '#1e3a8a',  // Darkest blue
        },
        gray: {
          50: '#f9fafb',
          100: '#f3f4f6',
          200: '#e5e7eb', // Light borders
          300: '#d1d5db',
          400: '#9ca3af', // Icon colors
          500: '#6b7280', // Secondary text
          600: '#4b5563', // Primary text (light)
          700: '#374151', // Dark borders
          800: '#1f2937', // Dark backgrounds
          900: '#111827', // Dark secondary bg
        },
        // Semantic Colors
        semantic: {
          success: {
            50: '#f0fdf4',
            500: '#22c55e',
            600: '#16a34a',
            700: '#15803d',
          },
          warning: {
            50: '#fffbeb',
            500: '#f59e0b',
            600: '#d97706',
            700: '#b45309',
          },
          error: {
            50: '#fef2f2',
            500: '#ef4444',
            600: '#dc2626',
            700: '#b91c1c',
          },
        },
        // Content-specific colors
        content: {
          paper: '#fafaf9',
          book: '#f8fafc',
          article: '#f9fafb',
        },
      },
      // Enhanced Spacing System
      spacing: {
        '15': '3.75rem',
        '18': '4.5rem',
        '72': '18rem',
        '84': '21rem',
        '88': '22rem',
        '96': '24rem',
      },
      // Reading-focused Layout Utilities
      maxWidth: {
        'reading': '65ch',      // Optimal reading line length
        'content': '75ch',      // Content display
        '8xl': '88rem',
        '9xl': '96rem',
      },
      screens: {
        'xs': '475px',          // Better mobile breakpoint
        '3xl': '1600px',        // Large desktop screens
      },
      // Enhanced Border Radius
      borderRadius: {
        '4xl': '2rem',
        '5xl': '2.5rem',
        'content': '0.75rem',   // Consistent content card radius
      },
      // Content-specific Box Shadows
      boxShadow: {
        'content': '0 2px 8px -2px rgba(0, 0, 0, 0.1), 0 4px 12px -4px rgba(0, 0, 0, 0.1)',
        'reading': '0 4px 16px -4px rgba(0, 0, 0, 0.1)',
        'floating': '0 8px 32px -8px rgba(0, 0, 0, 0.12)',
        'dark-content': '0 2px 8px -2px rgba(0, 0, 0, 0.3), 0 4px 12px -4px rgba(0, 0, 0, 0.3)',
      },
      // Reading-focused Animations
      animation: {
        'fade-in': 'fadeIn 0.2s ease-in-out',
        'slide-up': 'slideUp 0.3s ease-out',
        'scale-in': 'scaleIn 0.15s ease-in-out',
        'reading-progress': 'readingProgress 0.3s ease-out',
        'bookmark-save': 'bookmarkSave 0.4s ease-in-out',
        'content-load': 'contentLoad 0.5s ease-out',
        'queue-add': 'queueAdd 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        scaleIn: {
          '0%': { transform: 'scale(0.95)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        readingProgress: {
          '0%': { width: '0%' },
          '100%': { width: 'var(--progress-width)' },
        },
        bookmarkSave: {
          '0%': { transform: 'scale(1)' },
          '50%': { transform: 'scale(1.2)' },
          '100%': { transform: 'scale(1)' },
        },
        contentLoad: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        queueAdd: {
          '0%': { transform: 'scale(0.9)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
      },
    },
  },
  plugins: [
    require('@tailwindcss/forms'),           // Better form styling
    require('@tailwindcss/typography'),      // Rich content styling
    require('@tailwindcss/aspect-ratio'),    // Image/video ratios
  ],
};