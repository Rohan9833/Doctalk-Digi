
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import basicSsl from "@vitejs/plugin-basic-ssl";

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    basicSsl(),
  ],

  server: {
    port: 5173,
    host: "0.0.0.0",

    allowedHosts: [
      "duplex-slate-kilobyte.ngrok-free.dev",
    ],

    proxy: {
      "/api": {
        target: "http://127.0.0.1:2468",
        changeOrigin: true,
        secure: false,
      },
    },
  },
});
