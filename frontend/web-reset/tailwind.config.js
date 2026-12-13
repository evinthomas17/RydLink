/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        rydlink: {
          orange: "#ea6e09",
          dark: "#1a1a1a",
          bg: "#f5f5f1",
          text: "#333333",
        }
      }
    }
  },
  plugins: [],
}