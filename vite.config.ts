import {defineConfig, loadEnv} from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig(({mode}) => {
    // Порт API читаем из .env, чтобы прокси и сервер не расходились.
    const env = loadEnv(mode, process.cwd(), '')
    const apiTarget = `http://127.0.0.1:${env.PORT || '3001'}`
    const proxy = {'/api': {target: apiTarget}}

    return {
        assetsInclude: ['**/*.md'], // Говорим Vite, что .md — это ассет
        plugins: [react()],
        appType: 'spa',
        server: {proxy},
        preview: {proxy},
    }
})
