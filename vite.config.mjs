import { defineConfig } from "vite";
export default defineConfig(({ mode }) => ({
  plugins:
    mode === "lite"
      ? [
          {
            name: "island-lite",
            transformIndexHtml(html) {
              return html
                .replace("咕叽岛·造物计划 |", "咕叽岛·造物计划 · 轻量版 |")
                .replace(
                  "在咕叽岛上创造物种、制定法则，看看明早会发生什么。",
                  "用内置造物和互动组合打造小岛，世界保存在当前浏览器。",
                );
            },
          },
        ]
      : [],
  worker: { format: "es" },
  build: {
    outDir: mode === "lite" ? "dist-lite" : "dist",
    target: "es2022",
    rollupOptions: {
      output: {
        manualChunks: { three: ["three"], ui: ["react", "react-dom"] },
      },
    },
  },
}));
