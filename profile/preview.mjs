import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const CARDS_DIR = path.join(__dirname, 'cards');
const CONFIG_PATH = path.join(__dirname, 'config.json');
const PORT = Number(process.env.PORT || 4321);

function buildHtml(config) {
  const projects = (config.projects ?? []).slice(0, 4);
  const links = (config.links ?? []).slice(0, 4);

  const renderModeColumn = (mode) => {
    const bg = mode === 'dark' ? '#0d1117' : '#ffffff';
    const border = mode === 'dark' ? '#30363d' : '#d0d7de';
    const text = mode === 'dark' ? '#e6edf3' : '#1f2328';
    return `
      <section class="panel" style="background:${bg};border-color:${border};color:${text};">
        <header class="panel-head">
          <span>GitHub ${mode.toUpperCase()} Mode (896px README width)</span>
          <span>@${config.username}</span>
        </header>
        <div class="readme">
          <img src="/cards/header-${mode}.svg" alt="Header" class="full" />
          <img src="/cards/about-${mode}.svg" alt="About" class="full" />
          <img src="/cards/stack-${mode}.svg" alt="Stack" class="full" />
          <div class="pair">
            <img src="/cards/stats-${mode}.svg" alt="Stats" />
            <img src="/cards/languages-${mode}.svg" alt="Languages" />
          </div>
          <img src="/cards/streak-${mode}.svg" alt="Streak" class="full" />
          <img src="/cards/projects-heading-${mode}.svg" alt="Projects" class="full" />
          <div class="pair">
            ${projects.slice(0, 2).map((p, i) => `<a href="${p.url}" target="_blank" rel="noreferrer"><img src="/cards/project-${i + 1}-${mode}.svg" alt="${p.name}" /></a>`).join('')}
          </div>
          <div class="pair">
            ${projects.slice(2, 4).map((p, i) => `<a href="${p.url}" target="_blank" rel="noreferrer"><img src="/cards/project-${i + 3}-${mode}.svg" alt="${p.name}" /></a>`).join('')}
          </div>
          <div class="quad">
            ${links.map((l, i) => `<a href="${l.url}" target="_blank" rel="noreferrer"><img src="/cards/link-${i + 1}-${mode}.svg" alt="${l.label}" /></a>`).join('')}
          </div>
          <img src="/cards/footer-${mode}.svg" alt="Footer" class="full" />
        </div>
      </section>
    `;
  };

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>GitHub Profile README Preview — ${config.username}</title>
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; padding: 24px; background: #161b22; color: #e6edf3; font-family: system-ui, -apple-system, sans-serif; }
    .toolbar { display: flex; gap: 10px; justify-content: center; margin-bottom: 20px; }
    button { border: 1px solid #30363d; background: #21262d; color: #e6edf3; padding: 8px 16px; border-radius: 8px; cursor: pointer; font-weight: 600; }
    button.active { border-color: #ff5a5e; color: #ff5a5e; }
    .wrap { display: flex; flex-direction: column; gap: 28px; align-items: center; }
    .panel { width: 100%; max-width: 944px; border: 1px solid; border-radius: 12px; padding: 20px 24px 28px; }
    .panel-head { display: flex; justify-content: space-between; font-size: 12px; opacity: 0.75; margin-bottom: 14px; font-family: ui-monospace, monospace; }
    .readme { width: 100%; max-width: 896px; margin: 0 auto; display: flex; flex-direction: column; gap: 10px; }
    .readme img { display: block; width: 100%; height: auto; }
    .pair { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
    .quad { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; }
    .hidden { display: none; }
  </style>
</head>
<body>
  <div class="toolbar">
    <button id="btn-both" class="active" onclick="setMode('both')">Dark + Light</button>
    <button id="btn-dark" onclick="setMode('dark')">Dark only</button>
    <button id="btn-light" onclick="setMode('light')">Light only</button>
  </div>
  <div class="wrap">
    <div id="col-dark">${renderModeColumn('dark')}</div>
    <div id="col-light">${renderModeColumn('light')}</div>
  </div>
  <script>
    function setMode(m) {
      document.getElementById('col-dark').classList.toggle('hidden', m === 'light');
      document.getElementById('col-light').classList.toggle('hidden', m === 'dark');
      for (const id of ['both', 'dark', 'light']) {
        document.getElementById('btn-' + id).classList.toggle('active', id === m);
      }
    }
  </script>
</body>
</html>`;
}

const server = http.createServer(async (req, res) => {
  try {
    const urlPath = (req.url || '/').split('?')[0];
    if (urlPath === '/' || urlPath === '/index.html') {
      const config = JSON.parse(await fs.readFile(CONFIG_PATH, 'utf8'));
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(buildHtml(config));
      return;
    }
    if (urlPath.startsWith('/cards/')) {
      const safeName = path.basename(urlPath);
      const svg = await fs.readFile(path.join(CARDS_DIR, safeName), 'utf8');
      res.writeHead(200, { 'Content-Type': 'image/svg+xml; charset=utf-8', 'Cache-Control': 'no-store' });
      res.end(svg);
      return;
    }
    res.writeHead(404);
    res.end('Not found');
  } catch (err) {
    res.writeHead(500);
    res.end(String(err));
  }
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`Preview server running at http://127.0.0.1:${PORT} (root: ${ROOT_DIR})`);
});
