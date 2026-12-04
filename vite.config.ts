import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
export default defineConfig({
  // GitHub Pages memerlukan base subpath; lokal tetap "/".
  base: process.env.VITE_BASE ?? "/",
  resolve: { alias: { "@": new URL("./src", import.meta.url).pathname } },
  plugins: [react()],
  // Host publik (tunnel/domain) harus diizinkan agar Vite tidak membalas 403.
  server: { allowedHosts: [".trycloudflare.com", ".vercel.app"] },
  preview: { allowedHosts: [".trycloudflare.com", ".vercel.app"] },
  test: { include: ["src/**/*.test.ts"] },
});
