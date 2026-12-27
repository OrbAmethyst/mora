import { resolve } from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  // Lab sheets @import the single-source tokens.css from core/ (15 Dec 2026).
  server: {
    fs: {
      allow: [resolve(__dirname, "..")],
    },
  },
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
        "home-dash": resolve(__dirname, "home-dash.html"),
        "home-variants": resolve(__dirname, "home-variants.html"),
        "home-final": resolve(__dirname, "home-final.html"),
        dashboard: resolve(__dirname, "dashboard.html"),
        "mobile-avatar": resolve(__dirname, "mobile-avatar.html"),
        shelf: resolve(__dirname, "shelf.html"),
        "shelf-final": resolve(__dirname, "shelf-final.html"),
        ritual: resolve(__dirname, "ritual.html"),
        "in-progress": resolve(__dirname, "in-progress.html"),
        "bookstore-2": resolve(__dirname, "bookstore-2.html"),
        profile: resolve(__dirname, "profile.html"),
        "profile-desk": resolve(__dirname, "profile-desk.html"),
        "patch-notes": resolve(__dirname, "patch-notes.html"),
        "shadow-compare": resolve(__dirname, "shadow-compare.html"),
        "design-review": resolve(__dirname, "design-review.html"),
      },
    },
  },
});
