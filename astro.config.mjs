import { defineConfig, fontProviders } from 'astro/config';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
  site: process.env.SITE ?? 'https://kadkhodaei.de',
  output: 'static',
  // One small stylesheet: inlined, it renders with the HTML instead of
  // blocking the first paint on a second request.
  build: { inlineStylesheets: 'always' },
  fonts: [
    {
      name: 'Inter',
      cssVariable: '--font-inter',
      provider: fontProviders.fontsource(),
      // Variable font: one file per style covers every weight the site uses
      // (400-700), so the single preloaded file already renders the nav and
      // hero. With static files, 500/600 were separate downloads found only
      // after layout, and the first screen visibly swapped from Arial late.
      weights: ['100 900'],
    },
    {
      name: 'JetBrains Mono',
      cssVariable: '--font-jetbrains-mono',
      provider: fontProviders.fontsource(),
      // Variable for the same reason; the site never sets the mono in italic.
      weights: ['100 800'],
      styles: ['normal'],
    },
  ],
  integrations: [
    react(),
    sitemap({
      // Legal pages carry noindex; listing them in the sitemap would contradict it.
      filter: (page) => !/\/(impressum|datenschutz)\/?$/.test(new URL(page).pathname),
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
    resolve: {
      alias: {
        '@': '/src',
      },
    },
  },
});
