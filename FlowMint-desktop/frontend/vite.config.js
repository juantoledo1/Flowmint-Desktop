import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      // Alias to point to the main node_modules of FlowMint-desktop
      'react': path.resolve(__dirname, '../../node_modules/react'),
      'react-dom': path.resolve(__dirname, '../../node_modules/react-dom'),
      'react-router-dom': path.resolve(__dirname, '../../node_modules/react-router-dom'),
      'react-bootstrap': path.resolve(__dirname, '../../node_modules/react-bootstrap'),
      'bootstrap': path.resolve(__dirname, '../../node_modules/bootstrap'),
      'lucide-react': path.resolve(__dirname, '../../node_modules/lucide-react'),
      'framer-motion': path.resolve(__dirname, '../../node_modules/framer-motion'),
      'react-big-calendar': path.resolve(__dirname, '../../node_modules/react-big-calendar'),
      'moment': path.resolve(__dirname, '../../node_modules/moment'),
      'moment-timezone': path.resolve(__dirname, '../../node_modules/moment-timezone'),
      'axios': path.resolve(__dirname, '../../node_modules/axios'),
      'chart.js': path.resolve(__dirname, '../../node_modules/chart.js'),
      'react-chartjs-2': path.resolve(__dirname, '../../node_modules/react-chartjs-2'),
      'chartjs-plugin-datalabels': path.resolve(__dirname, '../../node_modules/chartjs-plugin-datalabels'),
      'dayjs': path.resolve(__dirname, '../../node_modules/dayjs'),
      'react-icons': path.resolve(__dirname, '../../node_modules/react-icons'),
      'react-bootstrap-icons': path.resolve(__dirname, '../../node_modules/react-bootstrap-icons'),
      // Add other dependencies as needed
    },
  },
  build: {
    outDir: '../dist/frontend',
    emptyOutDir: true, // Ensure the output directory is cleaned before build
    assetsDir: 'assets', // Keep assets relative
    rollupOptions: {
      output: {
        entryFileNames: `[name].js`,
        chunkFileNames: `[name].js`,
        assetFileNames: `[name].[ext]`
      }
    }
  }
});
