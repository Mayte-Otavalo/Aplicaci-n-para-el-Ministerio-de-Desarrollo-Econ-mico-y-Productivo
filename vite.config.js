import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return;
          if (id.includes('firebase/firestore')) return 'vendor-firestore';
          if (id.includes('firebase/auth')) return 'vendor-firebase-auth';
          if (id.includes('firebase')) return 'vendor-firebase-core';
          if (id.includes('qrcode.react')) return 'vendor-qr';
          if (id.includes('lucide-react')) return 'vendor-icons';
          if (id.includes('react-router')) return 'vendor-router';
          if (id.includes('react-dom') || id.includes('react/')) {
            return 'vendor-react';
          }
        },
      },
    },
  },
});
