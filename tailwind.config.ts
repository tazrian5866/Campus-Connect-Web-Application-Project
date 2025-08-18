import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/app/**/*.{ts,tsx}",
    "./src/components/**/*.{ts,tsx}",
    "./src/pages/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          primary: "#1e3a8a",
          secondary: "#fbbf24",
          accent: "#065f46",
          bg: "#fefce8",
          text: "#1f2937",
        },
      },
      borderRadius: { xl: "0.75rem", "2xl": "1rem" },
      boxShadow: { soft: "0 6px 20px rgba(0,0,0,0.05)" },
    },
  },
  plugins: [],
};
export default config;
