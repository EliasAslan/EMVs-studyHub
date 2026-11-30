import { defineConfig } from "vite";
import pkg from "./package.json" with { type: "json" };

export default defineConfig({
  define: {
    __WIDGET_VERSION__: JSON.stringify(pkg.version),
  },
  build: {
    lib: {
      entry: "index.js",
      formats: ["es"],
      fileName: () => "index.js",
      cssFileName: "index",
    },
    outDir: "dist",
    emptyOutDir: true,
    rollupOptions: {
      output: {
        assetFileNames: "index.css",
      },
    },
  },
});
