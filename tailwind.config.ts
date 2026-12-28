import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: { extend: { colors: {
    primary: "#1D4ED8", header: "#0F2A5C", accent: "#F59E0B", pagebg: "#F4F7FC",
    ink: "#14213D", muted: "#64748B", line: "#DCE5F2", success: "#15803D", offer: "#DC2626", soft: "#EAF0FE",
  }, fontFamily: { sans: ["Inter", "system-ui", "sans-serif"] } } },
  plugins: [],
};
export default config;
