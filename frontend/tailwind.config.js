export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#eefbf7",
          100: "#d5f4eb",
          200: "#abe8d8",
          300: "#7ad7c1",
          400: "#44bfa4",
          500: "#2e9a87",
          600: "#237b6d",
          700: "#1f6259",
          800: "#1d4f49",
          900: "#1b423d"
        }
      },
      fontFamily: {
        display: ["'Sora'", "sans-serif"],
        body: ["'Manrope'", "sans-serif"]
      }
    },
  },
  plugins: [],
};
