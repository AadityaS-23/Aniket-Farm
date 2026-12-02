import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Node/Vite is the build & dev toolchain only — not a backend.
export default defineConfig({
  plugins: [react()],
  server: { port: 5173 },
});
