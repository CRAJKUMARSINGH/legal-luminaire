import { defineConfig } from "vite";
import { readFile, writeFile } from "node:fs/promises";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outputDirectory = path.resolve(__dirname, "dist/public");
const netlifyBackend = process.env.NETLIFY_BACKEND_ORIGIN?.trim();
let netlifyApiRewrite: string | undefined;
if (netlifyBackend) {
  const backend = new URL(netlifyBackend);
  if (backend.protocol !== "https:" || backend.pathname !== "/" ||
      backend.username || backend.password || backend.search || backend.hash) {
    throw new Error("NETLIFY_BACKEND_ORIGIN must be an HTTPS origin without credentials or a path.");
  }
  netlifyApiRewrite = `/api/* ${backend.origin}/api/:splat 200!`;
}
const backendProxy = {
  "/api": {
    target: process.env.VITE_BACKEND_URL || "http://127.0.0.1:8000",
    changeOrigin: true,
  },
};

export default defineConfig({
  plugins: [
    react({
      babel: {
        plugins: [
          ["babel-plugin-react-compiler", { target: "19", runtime: "automatic" }]
        ]
      }
    }),
    tailwindcss(),
    {
      name: "netlify-api-rewrite",
      apply: "build",
      async writeBundle({ dir }) {
        if (!netlifyApiRewrite) return;
        const redirects = path.join(dir ?? outputDirectory, "_redirects");
        const existing = await readFile(redirects, "utf8");
        await writeFile(redirects, `${netlifyApiRewrite}\n${existing}`);
      },
    },
  ],
  resolve: {
    alias: { "@": path.resolve(__dirname, "src") },
    dedupe: ["react", "react-dom"],
  },
  root: __dirname,
  build: {
    outDir: outputDirectory,
    manifest: true,
    emptyOutDir: true,
    rollupOptions: {
      output: {
        manualChunks(id) {
          const module = id.replaceAll("\\", "/");
          if (!/\/node_modules\//.test(module)) return undefined;
          if (/\/node_modules\/(?:react|react-dom|scheduler)\//.test(module)) return "vendor-react";
          if (/\/node_modules\/wouter\//.test(module)) return "vendor-router";
          if (/\/node_modules\/@tanstack\//.test(module)) return "vendor-query";
          if (/\/node_modules\/@radix-ui\//.test(module)) return "vendor-radix";
          if (/\/node_modules\/(?:lucide-react|react-icons)\//.test(module)) return "vendor-icons";
          if (/\/node_modules\/(?:date-fns|clsx|tailwind-merge)\//.test(module)) return "vendor-utils";
        },
        onlyExplicitManualChunks: true,
      }
    },
    // Production source maps multiplied the already large multi-route bundle
    // beyond the memory available to the deployment builder. Keep debugging
    // source maps in local development rather than making deploys fragile.
    sourcemap: false,
  },
  server: {
    port: 5173,
    host: "0.0.0.0",
    proxy: backendProxy,
    fs: {
      allow: [__dirname, path.resolve(__dirname, "../../node_modules")],
    },
  },
  preview: { proxy: backendProxy },
  optimizeDeps: {
    include: ["react", "react-dom", "wouter", "@radix-ui/react-dialog",
      "@radix-ui/react-select", "lucide-react", "clsx", "tailwind-merge", "date-fns"]
  },
  test: {
    globals: true,
    environment: "node",
    include: ["src/**/*.test.ts", "src/**/*.test.tsx"],
    coverage: {
      provider: "v8",
      reporter: ["text", "json", "html"],
      include: ["src/lib/modules/**/*.ts"],
      exclude: ["src/lib/modules/**/index.ts"],
    },
    alias: { "@": path.resolve(__dirname, "src") },
  },
});
