import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  base: "./",
  build: {
    target: ["es2020", "safari14"],
    cssTarget: ["safari14"],
  },
  plugins: [react(), tailwindcss()],
});
