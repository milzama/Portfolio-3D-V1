/** @type {import('tailwindcss').Config} */
export default {
    content: ["./index.html", "./src/**/*.{js,jsx}"],
    theme: {
      extend: {
        colors: {
          ink: "#070606",
          cream: "#f3ebc8",
          brand: "#e3171e",
        },
        fontFamily: {
          display: ['"Archivo Black"', "sans-serif"],
          body: ['"Inter Tight"', "sans-serif"],
          marker: ['"Permanent Marker"', "cursive"],
          mono: ['"JetBrains Mono"', "monospace"],
        },
      },
    },
    plugins: [],
  };
  