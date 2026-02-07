import typography from "@tailwindcss/typography";

/** @type {import('tailwindcss').Config} */
export default {
  content: ["content/**/*.{njk,md}", "_includes/**/*.njk"],
  theme: {
    extend: {},
  },
  plugins: [typography],
}

