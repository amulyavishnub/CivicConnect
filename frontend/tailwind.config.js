/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          50: '#f0f4fa',
          100: '#dce5f2',
          200: '#b9cbe5',
          500: '#1e40af',
          700: '#172554',
          800: '#0f1f3d',
          900: '#0b172e',
        },
        civic: {
          teal: '#0d9488',
          tealDark: '#0f766e',
          tealLight: '#ccfbf1',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
