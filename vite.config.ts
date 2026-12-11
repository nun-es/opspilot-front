import path from "node:path";
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

const nodeMajor = Number(process.versions.node.split(".")[0]);

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");

  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: { "@": path.resolve(__dirname, "./src") },
    },
    server: {
      port: 3000,
      proxy: {
        "/api": {
          target: env.VITE_API_PROXY_TARGET || "http://localhost:8080",
          changeOrigin: true,
        },
      },
    },
    test: {
      include: ["src/**/*.test.{ts,tsx}"],
      maxWorkers: 4,
      // Node 25+ ships its own global localStorage, which hides jsdom's storage in tests.
      execArgv: nodeMajor >= 25 ? ["--no-experimental-webstorage"] : [],
      environment: "jsdom",
      setupFiles: "./src/test/setup.ts",
      css: true,
      clearMocks: true,
    },
  };
});
