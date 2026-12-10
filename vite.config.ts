import path from 'path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Gemini is configured at runtime, never baked into the public bundle.
export default defineConfig({
      server: {
        port: 3000,
        host: '0.0.0.0',
      },
      plugins: [react()],
      resolve: {
        alias: {
          '@': path.resolve(__dirname, '.'),
        }
      },
      build: {
        rollupOptions: {
          output: {
            manualChunks: {
              react: ['react', 'react-dom'],
              icons: ['lucide-react'],
              genai: ['@google/genai']
            }
          }
        }
      }
});
