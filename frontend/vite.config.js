import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
    plugins: [react()],
    build: {
        rollupOptions: {
            output: {
                manualChunks(id) {
                    // Split heavy third-party libs into separate cached chunks
                    if (id.includes('node_modules')) {
                        if (id.includes('react-router')) return 'router'
                        if (id.includes('socket.io-client')) return 'socket'
                        if (id.includes('axios')) return 'http'
                    }
                },
            },
        },
        chunkSizeWarningLimit: 600,
    },
    server: {
        warmup: {
            clientFiles: [
                './src/main.jsx',
                './src/pages/Home.jsx',
                './src/pages/Products.jsx',
                './src/pages/Login.jsx',
            ],
        },
    },
})
