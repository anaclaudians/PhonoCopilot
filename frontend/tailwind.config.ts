import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        clinical: {
          bg: "#F8FAFC",
          ink: "#0F172A",
          teal: "#0D9488",
        },
      },
    },
  },
  plugins: [],
};
export default config;
