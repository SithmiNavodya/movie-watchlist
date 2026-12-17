/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#E50914',
          hover: '#C80812',
        },
        background: '#101827',
        surface: {
          DEFAULT: '#243044',
          hover: '#2D3C54',
          border: '#334155',
        },
        'text-main': '#F9FAFB',
        rating: '#FACC15',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
