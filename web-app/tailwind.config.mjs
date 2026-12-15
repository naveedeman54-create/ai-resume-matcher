/** @type {import('tailwindcss').Config} */
const config = {
  content: [
    "./app/**/*.{js,jsx,mdx}",
    "./components/**/*.{js,jsx,mdx}",
    "./lib/**/*.{js,jsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          dark: "#713B4B",
          accent: "#A65F70",
          soft: "#DDAEAD",
          bg: "#F7EEE5",
        },
      },
    },
  },
  plugins: [],
};

export default config;
