import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

function readRequestBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on('data', (chunk) => chunks.push(chunk));
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

function localApiPlugin(env) {
  return {
    name: 'local-vercel-api',
    configureServer(server) {
      // Load server-only env vars for local `npm run dev` (never exposed to client bundle)
      for (const key of ['MONGODB_URI', 'MONGODB_DB', 'ADMIN_KEY']) {
        if (!process.env[key] && env[key]) {
          process.env[key] = env[key];
        }
      }

      server.middlewares.use('/api/response', async (req, res) => {
        const resAdapter = res;
        resAdapter.status = (code) => {
          res.statusCode = code;
          return resAdapter;
        };
        resAdapter.json = (payload) => {
          if (!res.headersSent) {
            res.setHeader('Content-Type', 'application/json; charset=utf-8');
          }
          res.end(JSON.stringify(payload));
          return resAdapter;
        };

        try {
          if (req.method === 'POST') {
            req.body = await readRequestBody(req);
          }

          // Re-import via Vite SSR loader so edits to api/response.js reflect immediately
          const { default: handler } = await import('./api/response.js');
          await handler(req, resAdapter);
        } catch (err) {
          console.error('[local-api] error:', err);
          if (!res.headersSent) {
            resAdapter.status(500).json({ error: 'Local API handler failed.' });
          }
        }
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  return {
    plugins: [react(), localApiPlugin(env)],
    server: {
      port: 5173,
    },
  };
});
