import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

/** Vite config for a client that proxies /api to its local Express server. */
export const clientConfig = ({ port, apiPort }) =>
  defineConfig({
    plugins: [react()],
    resolve: { dedupe: ["react", "react-dom"] },
    server: { port, strictPort: true, proxy: { "/api": `http://127.0.0.1:${apiPort}` } },
  });
