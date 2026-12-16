/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Core VESH Brand Palette
        burgundy: {
          DEFAULT: '#4A101F',
          light: '#5F172A',
        },
        ivory: '#F5EFE9',
        wine: {
          DEFAULT: '#762A3A',
          dark: '#5C1E2B',
          soft: '#F7ECEE',
        },
        sage: {
          DEFAULT: '#A7AA91',
          dark: '#525641',
          soft: '#F1F2EC',
        },
        rose: {
          DEFAULT: '#D6B9B4',
          soft: '#F8F1EF',
          muted: '#E5D3CF',
        },
        espresso: {
          DEFAULT: '#302722',
          muted: '#6B5D55',
        },

        // Semantic aliases
        canvas: '#F5EFE9',
        surface: '#FFFFFF',
        ink: '#302722',
        muted: '#6B5D55',
        border: '#E5D8D3',
      },
      fontFamily: {
        serif: ['"Instrument Serif"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
