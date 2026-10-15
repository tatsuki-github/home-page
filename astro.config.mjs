import cloudflare from '@astrojs/cloudflare';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';
import { d1, r2 } from '@emdash-cms/cloudflare';
import { defineConfig } from 'astro/config';
import emdash from 'emdash/astro';
import { google } from 'emdash/auth/providers/google';

export default defineConfig({
  output: 'server',
  vite: { plugins: [tailwindcss()] },
  adapter: cloudflare(),
  integrations: [react(), emdash({
    database: d1({ binding: 'DB' }),
    storage: r2({ binding: 'MEDIA' }),
    authProviders: [google()],
    middleware: { outer: './src/outer-middleware.ts' },
  }), {
    name: 'fukuoka-google-auth',
    hooks: {
      'astro:config:setup': ({ injectRoute }) => {
        injectRoute({ pattern: '/_emdash/api/auth/oauth/google', entrypoint: './src/auth/google-start.ts', prerender: false });
        injectRoute({ pattern: '/_emdash/api/auth/oauth/google/callback', entrypoint: './src/auth/google-callback.ts', prerender: false });
      },
    },
  }],
  devToolbar: { enabled: false },
});
