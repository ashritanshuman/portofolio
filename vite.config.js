import { cpSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { defineConfig } from "vite";

const copyAssetsPlugin = () => ({
  name: "copy-static-assets",
  closeBundle() {
    const src = resolve(__dirname, "assets");
    const dest = resolve(__dirname, "dist/assets");
    if (existsSync(src)) {
      cpSync(src, dest, { recursive: true, force: false });
    }
  },
});

export default defineConfig({
  base: "./",
  server: {
    host: true,
    port: 5173,
  },
  preview: {
    host: true,
    port: 4173,
  },
  plugins: [copyAssetsPlugin()],
});
