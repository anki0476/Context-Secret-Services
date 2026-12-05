import {defineConfig} from 'vite';
import {fileURLToPath} from 'node:url';
import {writeFileSync, mkdirSync} from 'node:fs';

// Dev-only: tools/news-shots.html renders each case's newspaper photographs from the live scene and saves them
// here as public/news/<case>.jpg (+ -bg.jpg, -x0.jpg …) and <case>.json, for the light feed page (splash.html).
const saveNews = {
  name: 'save-news', apply: 'serve',
  configureServer(server) {
    server.middlewares.use('/__save-news', (req, res) => {
      const name = new URL(req.url, 'http://x').searchParams.get('name') || '';
      if (req.method !== 'POST' || !/^case-\d{3}(-bg|-x\d)?\.(jpg|json)$/.test(name)) { res.statusCode = 400; return res.end('bad'); }
      const chunks = []; req.on('data', c => chunks.push(c)); req.on('end', () => {
        const body = Buffer.concat(chunks).toString('utf8'), dir = fileURLToPath(new URL('./public/news/', import.meta.url));
        mkdirSync(dir, {recursive: true});
        writeFileSync(dir + name, name.endsWith('.jpg') ? Buffer.from(body.replace(/^data:image\/\w+;base64,/, ''), 'base64') : body);
        res.end('ok');
      });
    });
  },
};

const page = p => fileURLToPath(new URL(p, import.meta.url));
export default defineConfig({
  plugins: [saveNews],
  // Identifies this build: the safe-tier fallback (src/device-tier.js) is per build, so each upload retries full quality.
  define: {__BUILD_ID__: JSON.stringify(Date.now().toString(36))},
  build: {rollupOptions: {input: {main: page('./index.html'), game: page('./game.html'), splash: page('./splash.html'), characters: page('./characters.html')}}},
});
