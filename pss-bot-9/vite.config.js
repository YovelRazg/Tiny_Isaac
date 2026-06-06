import { defineConfig } from 'vite';

export default defineConfig({
  server: {
    port: 8765,
    strictPort: true,
    open: '/sidepanel.html',
  },
});
