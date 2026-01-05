/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
      colors: {
        olive: {
          50: '#fbfdf8',
          100: '#f5fbe8',
          200: '#eaf7d0',
          300: '#d7efaa',
          400: '#bee37b',
          500: '#a3d154',
          600: '#81b033',
          700: '#63892b',
          800: '#506e26',
          900: '#435b23',
        }
      }
    },
  },
  plugins: [],
}
