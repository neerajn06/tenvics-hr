/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          navy: "#16315c",
          cyan: "#21b2d9",
          50: "#eef2f8",
          100: "#d3dcee",
          200: "#b3c4e0",
          300: "#7d9bc9",
          400: "#4d72af",
          500: "#16315c",
          600: "#12284a",
          700: "#0e1f38",
          800: "#0a1626",
          900: "#060d14",
        },
        accent: {
          50: "#e6f9fe",
          100: "#b3edfb",
          200: "#80e0f9",
          300: "#4dd4f6",
          400: "#26c8f2",
          500: "#21b2d9",
          600: "#1a8ead",
          700: "#136a82",
          800: "#0d4656",
          900: "#06232b",
        },
      },
    },
  },
  plugins: [],
};
