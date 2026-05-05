import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Custom middleware to forcefully inject Cross-Origin Isolation headers
const crossOriginIsolation = () => ({
  name: 'configure-server',
  configureServer(server) {
    server.middlewares.use((_req, res, next) => {
      res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
      res.setHeader('Cross-Origin-Embedder-Policy', 'require-corp');
      // Adding CORS headers just to be completely safe
      res.setHeader('Access-Control-Allow-Origin', '*');
      next();
    });
  }
});

export default defineConfig({
  plugins: [react(), crossOriginIsolation()],
  server: {
    port: 5173,
  },
})