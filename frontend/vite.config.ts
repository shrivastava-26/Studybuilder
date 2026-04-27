import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor-react':    ['react', 'react-dom', 'react-router-dom'],
          'vendor-apollo':   ['@apollo/client', 'graphql'],
          'vendor-mui':      ['@mui/material', '@mui/icons-material', '@emotion/react', '@emotion/styled'],
          'vendor-datagrid': ['@mui/x-data-grid'],
          'vendor-charts':   ['recharts'],
          'vendor-forms':    ['react-hook-form', '@hookform/resolvers', 'zod'],
        },
      },
    },
  },
});
