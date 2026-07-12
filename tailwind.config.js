/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./App.tsx", "./src/**/*.{ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        ink: {
          950: "#0a0e13",
          900: "#0d1117",
          850: "#12181f",
          800: "#161d26",
          700: "#1f2937",
          600: "#2b3444",
        },
        line: "#232c38",
        fog: {
          100: "#e8edf2",
          300: "#b8c2cf",
          500: "#8792a3",
          600: "#6b7688",
        },
        sage: {
          400: "#6fb3a2",
          500: "#5e9c8f",
          600: "#4a7d72",
        },
        amber: "#d9a94e",
        clay: "#c06f5e",
      },
    },
  },
  plugins: [],
};
