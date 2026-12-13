import { resolve } from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, "index.html"),
        mobile: resolve(__dirname, "mobile.html"),
        desktop: resolve(__dirname, "desktop.html"),
        gate: resolve(__dirname, "gate.html"),
        fonts: resolve(__dirname, "fonts.html"),
        detail: resolve(__dirname, "detail.html"),
        buttons: resolve(__dirname, "buttons.html"),
        rimring: resolve(__dirname, "rimring.html"),
        navbar: resolve(__dirname, "navbar.html"),
      },
    },
  },
});
