import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";

// The /api proxy sends every request that starts with /api to the Frameflow
// backend (port 3000). The browser thinks it is talking to one server, so the
// login cookie works without any extra CORS setup.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    proxy: {
      "/api": {
        target: "http://localhost:3000",
        changeOrigin: true,
      },
      // uploaded pictures (avatars, frames, challenge covers) are served by the backend
      "/uploads": {
        target: "http://localhost:3000",
        changeOrigin: true,
      },
    },
  },
});
