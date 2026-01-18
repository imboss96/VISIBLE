import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3001,
    proxy: {
      '/api': 'http://localhost:5000'
    }
  },
  build: {
    // This splits your code into smaller pieces
    rollupOptions: {
      output: {
        manualChunks(id) {
          // Creates a separate 'vendor' file for all node_modules dependencies
          if (id.includes('node_modules')) {
            return 'vendor';
          }
        },
      },
    },
    // Increases the limit from 500kb to 1000kb to account for large libraries
    chunkSizeWarningLimit: 1000,
  }
})