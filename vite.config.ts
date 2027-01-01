import { defineConfig, type ProxyOptions } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";

// https://vitejs.dev/config/
// Relaie /api vers le backend local. L'en-tête Origin est retiré, sinon le
// backend refuse les appels venant d'une autre adresse que localhost:8081.
const proxy: Record<string, ProxyOptions> = {
  "/api": {
    target: "http://localhost:8080",
    changeOrigin: true,
    configure: (p) => p.on("proxyReq", (req) => req.removeHeader("origin")),
  },
};

const network = {
  host: "::",
  port: 8081,
  strictPort: true,
  allowedHosts: [".trycloudflare.com"],
  proxy,
};

export default defineConfig({
  server: network,
  preview: network,
  plugins: [
    react(),
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
