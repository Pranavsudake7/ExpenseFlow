/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#FFF0E5',
          100: '#FFE2CC',
          200: '#FFC599',
          300: '#FFA766',
          400: '#FF8D3B',
          500: '#FF7417', // Primary orange
          600: '#F4511E', // Deep orange
          700: '#D84315',
          800: '#BF360C',
          900: '#8D2404',
          DEFAULT: '#FF7417',
          orange: '#F4511E',
          peach: '#FFA766',
          amber: '#FF9800',
        },
        primary: {
          50: '#FFF0E5',
          100: '#FFE2CC',
          200: '#FFC599',
          300: '#FFA766',
          400: '#FF8D3B',
          500: '#FF7417',
          600: '#F4511E',
          700: '#D84315',
          800: '#BF360C',
          900: '#8D2404',
          DEFAULT: '#FF7417',
        },
        navy: {
          950: '#0A101D',
          900: '#0F172A',
          850: '#131D33',
          800: '#17233B', // Dark navy
          750: '#1E2D4D',
          700: '#273A63',
          600: '#334B80',
        },
        cream: {
          50: '#FFFFFF',
          100: '#FFF9F4', // Background
          200: '#FFF0E5', // Light orange tint
          300: '#F5E4D6',
          400: '#E2C9B5',
        },
        income: '#16A36A',
        expense: '#E94B4B',
        warning: '#F59E0B',
        fintechPurple: '#8067D8',
        fintechBlue: '#4389E8',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Plus Jakarta Sans', 'Poppins', 'Inter', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      boxShadow: {
        'glow-orange': '0 0 25px -4px rgba(255, 68, 0, 0.35)',
        'glow-orange-lg': '0 12px 45px -8px rgba(255, 68, 0, 0.45)',
        '3d-subtle': '0 10px 30px -5px rgba(0, 0, 0, 0.08), 0 4px 10px rgba(0, 0, 0, 0.03)',
        '3d-elevated': '0 20px 40px -10px rgba(0, 0, 0, 0.12), 0 8px 16px rgba(0, 0, 0, 0.06)',
        '3d-dark': '0 20px 50px -10px rgba(0, 0, 0, 0.65), 0 0 20px -5px rgba(255, 68, 0, 0.15)',
        'pill-orange': '0 4px 18px 0 rgba(255, 68, 0, 0.32)',
      },
      animation: {
        'float-slow': 'float 6s ease-in-out infinite',
        'float-reverse': 'floatReverse 7s ease-in-out infinite',
        'pulse-glow': 'pulseGlow 3s ease-in-out infinite',
        'tilt-shimmer': 'shimmer 2.5s linear infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px) rotate(0deg)' },
          '50%': { transform: 'translateY(-12px) rotate(1.5deg)' },
        },
        floatReverse: {
          '0%, 100%': { transform: 'translateY(0px) rotate(0deg)' },
          '50%': { transform: 'translateY(10px) rotate(-1.5deg)' },
        },
        pulseGlow: {
          '0%, 100%': { opacity: '0.4' },
          '50%': { opacity: '0.85' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
      borderRadius: {
        pill: '9999px',
        '2.5xl': '1.25rem',
        '3xl': '1.5rem',
      },
    },
  },
  plugins: [],
};
