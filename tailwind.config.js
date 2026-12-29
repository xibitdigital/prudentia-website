/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./public/**/*.html", "./public/form.js"],
  theme: {
    extend: {
      colors: {
        "teal-soft": "#4FD1C7",
        "blue-gentle": "#60A5FA",
        // Accessible partners of the two brand tints: use for text and behind white text
        "teal-deep": "#0F766E",
        "blue-deep": "#0070B8",
        ink: "#10294A",
        body: "#44566B",
        sage: "#9CA3AF",
        "warm-white": "#FEFEFE",
        ocean: "#0EA5E9",
      },
      fontFamily: {
        inter: ["Inter", "sans-serif"],
      },
    },
  },
  plugins: [],
};
