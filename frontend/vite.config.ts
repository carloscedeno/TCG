// Trigger redeploy - Sync Fix
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig(() => {
  process.env.VITE_ROBOTS = process.env.VITE_ROBOTS || 'index, follow';
  return {
  base: '/',
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      selfDestroying: true,
      registerType: 'autoUpdate',
      workbox: {
        clientsClaim: true,
        skipWaiting: true,
        cleanupOutdatedCaches: true,
      },
      includeAssets: ['favicon.ico', 'favicon.jpg', 'apple-touch-icon.png', 'logo-emporio.png'],
      manifest: {
        name: 'Geekorium TCG',
        short_name: 'Geekorium',
        description: 'Tu tienda local de TCG',
        theme_color: '#0a0a0a',
        background_color: '#0a0a0a',
        display: 'standalone',
        orientation: 'portrait',
        icons: [
          {
            src: '/apple-touch-icon.png',
            sizes: '180x180',
            type: 'image/png'
          },
          {
            src: '/favicon.jpg',
            sizes: '1080x1080',
            type: 'image/jpeg'
          }
        ]
      }
    })
  ],
  // Use the root .env file
  envDir: '../',
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor-react': ['react', 'react-dom', 'react-router-dom'],
          'vendor-supabase': ['@supabase/supabase-js'],
          'vendor-ui': ['lucide-react'],
        }
      }
    }
  }
}});
