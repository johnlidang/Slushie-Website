import { defineConfig, loadEnv } from 'vite';
import { resolve } from 'node:path';

function localApiMiddleware() {
  return {
    name: 'tropic-local-api-middleware',
    configureServer(server) {
      const mode = server.config.mode || 'development';
      const env = loadEnv(mode, process.cwd(), '');

      // Expose server-only variables to Node dev middleware ONLY (never bundled to client)
      const serverEnvKeys = [
        'STRIPE_SECRET_KEY',
        'STRIPE_WEBHOOK_SECRET',
        'SUPABASE_SERVICE_ROLE_KEY',
        'VITE_SUPABASE_URL',
        'VITE_SUPABASE_ANON_KEY',
      ];
      for (const key of serverEnvKeys) {
        if (env[key] && !process.env[key]) {
          process.env[key] = env[key];
        }
      }

      server.middlewares.use(async (req, res, next) => {
        const urlPath = (req.url || '').split('?')[0];
        if (
          urlPath !== '/api/create-checkout-session' &&
          urlPath !== '/api/verify-checkout-session'
        ) {
          return next();
        }

        try {
          // Parse query params
          const fullUrl = new URL(req.url, 'http://localhost:5173');
          req.query = Object.fromEntries(fullUrl.searchParams.entries());

          // Parse JSON body for POST/PUT/PATCH
          if (req.method !== 'GET' && req.method !== 'HEAD') {
            const chunks = [];
            for await (const chunk of req) {
              chunks.push(chunk);
            }
            const raw = Buffer.concat(chunks).toString('utf8');
            try {
              req.body = raw ? JSON.parse(raw) : {};
            } catch {
              req.body = {};
            }
          } else {
            req.body = {};
          }

          // Attach Vercel-compatible res.status(code).json(payload)
          res.status = (code) => {
            res.statusCode = code;
            return res;
          };
          res.json = (payload) => {
            if (!res.headersSent) {
              res.setHeader('Content-Type', 'application/json');
            }
            res.end(JSON.stringify(payload));
          };

          const modulePath =
            urlPath === '/api/create-checkout-session'
              ? './api/create-checkout-session.js'
              : './api/verify-checkout-session.js';
          const mod = await server.ssrLoadModule(modulePath);
          await mod.default(req, res);
        } catch (err) {
          console.error('[Dev API Error]', err);
          if (!res.headersSent) {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
          }
          res.end(JSON.stringify({ error: err?.message || 'Internal dev API error' }));
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [localApiMiddleware()],
  server: {
    host: 'localhost',
    port: 5173,
    strictPort: false,
  },
  preview: {
    host: 'localhost',
    port: 4173,
  },
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        admin: resolve(__dirname, 'admin.html'),
      },
    },
  },
});
