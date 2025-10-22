/** @type {import('tailwindcss').Config} */

module.exports = {
  content: [
    './src/**/*.{ts,tsx,html}' ,
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      screens: {
        'lgapp': '1000px', // custom breakpoint
      },
      fontFamily: {
        pixel: ['"VT323"', 'monospace'],
      },

    },
  },
  plugins: [],
}

