import path from "path";
import { defineConfig, loadEnv, type Plugin } from "vite";
import react from "@vitejs/plugin-react-swc";

// Serves /api from the same dev server, so `npm run dev` is the whole app.
const api = (mode: string): Plugin => ({
  name: "app-api",
  async configureServer(server) {
    for (const [k, v] of Object.entries(loadEnv(mode, process.cwd(), ""))) process.env[k] ??= v;
    const load = (file: string) => import(path.resolve(__dirname, file));
    const [{ createApi }, { nodeHandler }, { default: config }] = await Promise.all([
      load("server/api.js"), load("server/node.js"), load("server.config.js"),
    ]);
    const handler = nodeHandler(createApi(config));
    server.middlewares.use((req, res, next) => {
      if (req.url?.startsWith("/api/")) handler(req, res).catch(next);
      else next();
    });
  },
});

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [react(), api(mode)],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  server: {
    port: 5173,
    host: true,
  },
}));
