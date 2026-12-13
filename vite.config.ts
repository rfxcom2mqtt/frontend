import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
    plugins: [react()],
    server: {
        proxy: {
            '/api': {
                target: 'http://localhost:8890',
                changeOrigin: true,
                secure: false,
            },
            '/socket.io': {
                target: 'http://localhost:8890',
                changeOrigin: true,
                secure: false,
            },
        },
    },
    test: {
        environment: 'jsdom',
        setupFiles: ['./src/setupTests.ts'],
    },
    build: {
        outDir: 'build',
    },
});
