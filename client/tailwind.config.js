/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        forest: {
          DEFAULT: '#244B35',
          50: '#F1F6F3',
          100: '#DCE9E1',
          200: '#B8D2C3',
          300: '#8AB39C',
          400: '#598D70',
          500: '#376C4F',
          600: '#244B35',
          700: '#1D3D2B',
          800: '#162F21',
          900: '#102218',
          950: '#0B1610',
        },
        cream: {
          DEFAULT: '#F8F5EC',
          50: '#FCFBF7',
          100: '#F8F5EC',
          200: '#EFE9D9',
          300: '#E2D7BE',
          400: '#D1C09D',
        },
        gold: {
          DEFAULT: '#C5A15A',
          100: '#F7EFE0',
          200: '#EBD9B4',
          300: '#DEC085',
          400: '#D1B06F',
          500: '#C5A15A',
          600: '#A6833E',
          700: '#82652E',
        },
        espresso: {
          DEFAULT: '#382D25',
          50: '#F5F2F0',
          100: '#E8E0DA',
          200: '#CFC0B5',
          400: '#8E7869',
          600: '#5C4A3D',
          700: '#493B31',
          800: '#382D25',
          900: '#241C17',
        },
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 8px 30px -12px rgba(36, 75, 53, 0.12)',
        card: '0 10px 35px -15px rgba(56, 45, 37, 0.12)',
        glow: '0 12px 32px -10px rgba(197, 161, 90, 0.35)',
      },
      keyframes: {
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(18px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        floatSlow: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-6px)' },
        },
      },
      animation: {
        'fade-up': 'fadeUp 0.7s ease-out both',
        'fade-up-delay': 'fadeUp 0.8s ease-out 0.15s both',
        'fade-up-delay-2': 'fadeUp 0.85s ease-out 0.3s both',
        'fade-in': 'fadeIn 0.5s ease-out both',
        'float-slow': 'floatSlow 4s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
