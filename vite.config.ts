import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { imageDimensions } from './build/plugins/imageDimensions'
import { socialPreview } from './build/plugins/socialPreview'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd())
  const siteUrl = process.env.VITE_SITE_URL || env.VITE_SITE_URL ||
    process.env.CF_PAGES_URL || 'https://www.bandasiderock.com'

  return {
    plugins: [
      imageDimensions(),
      react(),
      socialPreview(siteUrl),
    ],
  }
})
