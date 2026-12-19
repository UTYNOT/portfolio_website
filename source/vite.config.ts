import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import { viteSingleFile } from "vite-plugin-singlefile";

// SINGLE=1 builds one index.html that opens straight from the file system (no server needed).
// The normal build splits code so each demo loads only when you scroll near it, for hosting.
export default defineConfig({
  base: "./",
  plugins: [react(), ...(process.env.SINGLE ? [viteSingleFile()] : [])],
  test: { environment: "node" },
});
