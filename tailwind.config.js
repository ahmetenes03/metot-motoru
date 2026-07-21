/** @type {import('tailwindcss').Config} */
// RENK DEĞERLERİ src/theme/tokens.ts İLE ELLE SENKRON — birini değiştirirsen ikisini de güncelle.
module.exports = {
  content: ["./App.tsx", "./src/**/*.{ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        ink: {
          950: "#07090d",
          900: "#0b0f14",
          850: "#10151c",
          800: "#151b24",
          700: "#1d2430",
          600: "#29323f",
        },
        line: "#1e2632",
        fog: {
          50: "#f2f5f8",
          100: "#e6ebf1",
          300: "#b6c0cd",
          500: "#87919f",
          600: "#66707e",
        },
        sage: {
          300: "#8fc4b6",
          400: "#6fb3a2",
          500: "#5e9c8f",
          600: "#4a7d72",
        },
        amber: "#d9a94e",
        clay: "#c06f5e",
      },
      fontFamily: {
        inter: ["Inter_400Regular"],
        "inter-medium": ["Inter_500Medium"],
        "inter-semibold": ["Inter_600SemiBold"],
        "inter-bold": ["Inter_700Bold"],
        display: ["SpaceGrotesk_700Bold"],
        "display-medium": ["SpaceGrotesk_500Medium"],
      },
    },
  },
  plugins: [],
};
