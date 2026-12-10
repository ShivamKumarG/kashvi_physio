/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        clinic: {
          paper: "#f7f6f0",
          ink: "#203d35",
          green: "#21483d",
          lime: "#d5e28b",
          muted: "#68756c",
        },
      },
      fontFamily: {
        sans: ['"DM Sans"', "Arial", "sans-serif"],
        display: ['"Manrope"', '"DM Sans"', "sans-serif"],
      },
    },
  },
  plugins: [],
};
