import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'node:path';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // Force IPv4 binding so Electron's loadURL('http://localhost:...') can connect.
    // Without this, Vite may bind to IPv6-only (::1) on macOS, causing
    // ERR_CONNECTION_REFUSED when Electron tries IPv4 first.
    host: '127.0.0.1',
  },
  resolve: {
    alias: {
      '@shared': path.resolve(__dirname, 'src/shared'),
      '@renderer': path.resolve(__dirname, 'src/renderer'),
    },
  },
});
