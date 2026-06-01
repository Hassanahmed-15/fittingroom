/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#111111",
        stonewash: "#f5f1ea",
        oat: "#ddd2c4",
        copper: "#b86b3c",
        clay: "#8f5a3c",
        charcoal: "#2c2b28"
      },
      fontFamily: {
        sans: ["Outfit", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ["Outfit", "ui-sans-serif", "system-ui", "sans-serif"]
      },
      boxShadow: {
        soft: "0 20px 60px rgba(17, 17, 17, 0.08)",
        card: "0 18px 45px rgba(17, 17, 17, 0.1)"
      }
    }
  },
  plugins: []
};
