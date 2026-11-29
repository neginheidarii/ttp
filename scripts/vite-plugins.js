import { site } from '../src/content/site.js';
import { posts } from '../src/content/posts.js';

const STATIC_ROUTES = ['/', '/events', '/impact', '/projects', '/donate', '/volunteer', '/blog'];

// Runs the serverless functions in /api during `npm run dev`,
// so the whole site (forms, checkout) works locally without extra tools.
export function localApi() {
  return {
    name: 'local-api',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (!req.url || !req.url.startsWith('/api/')) return next();
        const name = req.url
          .slice(5)
          .split('?')[0]
          .replace(/[^a-z0-9-]/gi, '');
        const send = (code, data) => {
          res.statusCode = code;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify(data));
        };
        let mod;
        try {
          mod = await server.ssrLoadModule(`/api/${name}.js`);
        } catch {
          return send(404, { error: 'Not found.' });
        }
        let raw = '';
        for await (const chunk of req) raw += chunk;
        req.rawBody = raw;
        try {
          req.body = raw ? JSON.parse(raw) : {};
        } catch {
          req.body = {};
        }
        res.status = (code) => {
          res.statusCode = code;
          return res;
        };
        res.json = (data) => {
          send(res.statusCode || 200, data);
          return res;
        };
        try {
          await mod.default(req, res);
        } catch (err) {
          console.error(err);
          if (!res.writableEnded) send(500, { error: 'Something went wrong on our side. Please try again.' });
        }
      });
    },
  };
}

// Absolute URLs in index.html, plus robots.txt and sitemap.xml generated from the content files.
export function seo() {
  const origin = site.url.replace(/\/+$/, '');
  return {
    name: 'seo',
    transformIndexHtml: (html) => html.replaceAll('%SITE_URL%', origin),
    generateBundle() {
      const urls = [...STATIC_ROUTES, ...posts.map((p) => `/blog/${p.slug}`)];
      const sitemap = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
        ...urls.map((u) => `  <url><loc>${origin}${u === '/' ? '/' : u}</loc></url>`),
        '</urlset>',
        '',
      ].join('\n');
      const robots = `User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /thank-you\n\nSitemap: ${origin}/sitemap.xml\n`;
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: sitemap });
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: robots });
    },
  };
}
