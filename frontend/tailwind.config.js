/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'daak-forest': '#061408',
        'daak-surface': '#081a08',
        'daak-card': '#0b1e0b',
        'daak-border': '#1a4d1a',
        'daak-neon': '#4ade80',
        'daak-green': '#16B851',
        'daak-dark-green': '#139D45',
      },
      boxShadow: {
        'glow-sm': '0 0 15px rgba(74, 222, 128, 0.15)',
        'glow-md': '0 0 30px rgba(74, 222, 128, 0.25)',
        'glow-lg': '0 0 50px rgba(74, 222, 128, 0.35)',
        'glow-tilt': '0 20px 50px rgba(0, 0, 0, 0.6), 0 0 30px rgba(74, 222, 128, 0.12)',
      },
      fontFamily: {
        poppins: ['Poppins', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
