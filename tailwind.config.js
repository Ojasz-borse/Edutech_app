/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: "class",
  content: [
    "./src/app/**/*.{js,jsx,ts,tsx}",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        saas: {
          bg: "#F8FAFC",
          surface: "#FFFFFF",
          border: "#E2E8F0",
          ink: "#0F172A",
          muted: "#64748B",
          primary: "#1D4ED8",
          primarySoft: "#EFF6FF",
          success: "#059669",
          warning: "#D97706",
          danger: "#DC2626",
        },
      },
    },
  },
  plugins: [],
};
