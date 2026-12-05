/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        // Older pages use `primary` (page background) and `secondary`
        // (accent), so those names now point at the new palette.
        primary: "#160b17",
        secondary: "#f5b841",
        velvet: {
          950: "#100711",
          900: "#160b17",
          800: "#211223",
          700: "#2d1a30",
          600: "#3d2541",
        },
        amber: {
          300: "#ffd98a",
          400: "#f5b841",
          500: "#e0a02a",
        },
        rose: {
          400: "#ff6b86",
          500: "#ff4d6d",
        },
        paper: "#f6ede8",
      },
      fontFamily: {
        sans: ['"Manrope Variable"', "ui-sans-serif", "system-ui", "sans-serif"],
        heading: ['"Big Shoulders Display"', "Impact", "sans-serif"],
      },
      container: {
        center: true,
        padding: "1rem",
      },
    },
  },
  plugins: [import("@tailwindcss/aspect-ratio")],
};
