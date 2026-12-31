import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  base: '/nano-banana-helper/',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['pwa-192x192.png', 'pwa-512x512.png'],
      manifest: {
        name: 'Nano Banana プロンプト補助ツール',
        short_name: 'NanoBanana',
        description: '選ぶ・埋めるだけでGemini向けの自然な画像生成プロンプトを作成できる補助ツール',
        theme_color: '#2563eb',
        background_color: '#f6f7fb',
        display: 'standalone',
        scope: '/nano-banana-helper/',
        start_url: '/nano-banana-helper/',
        icons: [
          {
            src: 'pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: 'pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: 'pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
    }),
  ],
});