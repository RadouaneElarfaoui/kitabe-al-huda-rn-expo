/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./App.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}", "./screens/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ['System'], // Use system font for now, can add custom fonts later
        arabic: ['System'],
      },
    },
  },
  presets: [require("nativewind/preset")],
  plugins: [],
}
