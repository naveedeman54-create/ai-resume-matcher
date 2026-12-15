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
        rg: {
          teal: "#024944",
          navy: "#293C7C",
          burgundy: "#812B4A",
          gold: "#C7984F",
          bronze: "#AD7C4B",
          surface: "#F5F7F8",
          card: "#FFFFFF",
        },
      },
    },
  },
  plugins: [],
};

export default config;
