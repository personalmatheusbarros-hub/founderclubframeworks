import { defineConfig } from 'astro/config'
import wix from '@wix/astro'
import wixHostingAdapter from '@wix/astro-wix-hosting-adapter'

export default defineConfig({
  integrations: [wix()],
  security: { checkOrigin: false },
  adapter: wixHostingAdapter(),
  output: 'server',
})
