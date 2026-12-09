import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

function injectSiteOriginMeta() {
  return {
    name: 'inject-site-origin-meta',
    transformIndexHtml(html) {
      const rawOrigin =
        process.env.SITE_URL ||
        process.env.VITE_SITE_URL ||
        process.env.VERCEL_PROJECT_PRODUCTION_URL ||
        process.env.VERCEL_URL ||
        ''
      const siteOrigin = rawOrigin
        ? (rawOrigin.startsWith('http') ? rawOrigin : `https://${rawOrigin}`).replace(/\/+$/, '')
        : ''
      return html.replace(/__SITE_ORIGIN__/g, siteOrigin)
    }
  }
}

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), injectSiteOriginMeta()],
  server: {
    port: 3000,
    open: true
  }
})
