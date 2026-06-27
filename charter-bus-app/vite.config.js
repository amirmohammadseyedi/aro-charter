import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import { mergeAllowedHosts } from "./config/hosts.js";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");

  return {
    plugins: [react()],
    server: {
      host: "0.0.0.0",
      port: 5173,
      allowedHosts: mergeAllowedHosts(env.VITE_ALLOWED_HOSTS),
    },
    preview: {
      host: "0.0.0.0",
      port: 4173,
      allowedHosts: mergeAllowedHosts(env.VITE_ALLOWED_HOSTS),
    },
  };
});
