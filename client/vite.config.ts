import react from '@vitejs/plugin-react';
import { resolve } from 'path';
import { defineConfig } from 'vite';
import tsconfigPaths from 'vite-tsconfig-paths';

export default defineConfig({
  plugins: [
    react({
      babel: {
        plugins: [
          ['babel-plugin-react-compiler', { dev: true }],
          [
            'babel-plugin-import',
            {
              libraryName: '@mui/icons-material',
              libraryDirectory: '',
              camel2DashComponentName: false,
            },
            'mui-icons',
          ],
        ],
      },
    }),
    tsconfigPaths(),
  ],
  // PREVIEW ONLY: no build of this branch can reach the real server.
  define: {
    'import.meta.env.VITE_API_URL': JSON.stringify('https://sample.invalid'),
  },
  resolve: {
    alias: {
      mongoose: resolve(__dirname, 'src/sampleApi/mongooseShim.ts'),
      '@': resolve(__dirname, 'src'),
      '@lyra/shared': resolve(__dirname, '../shared/index.ts'),
    },
  },
  server: {
    port: parseInt(process.env.VITE_PORT || '3000'),
    open: true,
  },
});
