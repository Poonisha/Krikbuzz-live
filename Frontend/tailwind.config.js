/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#04070F',
          900: '#070D1A',
          850: '#0A1222',
          800: '#0E1930',
          700: '#14243F',
          600: '#1D3154',
        },
        neon: {
          400: '#7CFFB2',
          500: '#3DFF88',
          600: '#22E56E',
          700: '#16B956',
        },
        wicket: {
          400: '#FF7A7A',
          500: '#F04E4E',
          600: '#D63A3A',
        },
        gold: {
          400: '#FFD166',
          500: '#F5B93B',
        },
      },
      fontFamily: {
        display: ['"Chakra Petch"', 'sans-serif'],
        body: ['Inter', 'system-ui', 'sans-serif'],
      },
      animation: {
        'pulse-dot': 'pulseDot 1.4s ease-in-out infinite',
        'fade-up': 'fadeUp 0.35s ease-out both',
        'ball-pop': 'ballPop 0.3s ease-out both',
        shimmer: 'shimmer 2.2s linear infinite',
      },
      keyframes: {
        pulseDot: {
          '0%, 100%': { opacity: '1', transform: 'scale(1)' },
          '50%': { opacity: '0.45', transform: 'scale(0.8)' },
        },
        fadeUp: {
          from: { opacity: '0', transform: 'translateY(10px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        ballPop: {
          from: { opacity: '0', transform: 'scale(0.6)' },
          to: { opacity: '1', transform: 'scale(1)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-400px 0' },
          '100%': { backgroundPosition: '400px 0' },
        },
      },
    },
  },
  plugins: [],
};
