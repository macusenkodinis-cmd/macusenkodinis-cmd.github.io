import { readFileSync } from 'node:fs';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';

const { siteUrl } = JSON.parse(readFileSync(new URL('./site.config.json', import.meta.url), 'utf8')) as { siteUrl: string };
const SITE = siteUrl.endsWith('/') ? siteUrl : siteUrl + '/';

/** Puts the real address into index.html and writes sitemap.xml + robots.txt at build time. */
function seo(): Plugin {
  return {
    name: 'dm-seo',
    transformIndexHtml: (html) => html.replaceAll('%SITE_URL%', SITE),
    generateBundle() {
      const today = new Date().toISOString().slice(0, 10);
      const urls = ['', '?lang=uk', '?lang=ru', '?lang=pl']
        .map((q) => `  <url><loc>${SITE}${q.replace('&', '&amp;')}</loc><lastmod>${today}</lastmod></url>`)
        .join('\n');
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
      });
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: `User-agent: *\nAllow: /\n\nSitemap: ${SITE}sitemap.xml\n` });
    },
  };
}

// base: './' keeps every path relative, so the build works on GitHub Pages under /<repo>/.
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), seo()],
  build: { target: 'es2022', assetsInlineLimit: 0 },
});
