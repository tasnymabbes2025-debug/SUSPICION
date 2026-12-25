import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';
const PREVIEW_DIR = path.join(__dirname, 'docs', 'apercu');

const SCREENSHOTS = [
  { file: '01_menu.jpg', label: 'Menu principal' },
  { file: '13_explorer.jpg', label: 'Explorer' },
  { file: '02_carte.jpg', label: 'Carte du manoir' },
  { file: '03_interrogatoire.jpg', label: 'Interrogatoire' },
  { file: '04_analyse_ia_explicable.jpg', label: 'Analyse IA explicable' },
  { file: '05_archives_dechiffrement.jpg', label: 'Archives & déchiffrement' },
  { file: '06_mnemosyne.jpg', label: 'MNÉMOSYNE' },
  { file: '07_codex.jpg', label: 'Codex de l’IA' },
  { file: '12_resultat.jpg', label: 'Bilan final' },
];

const ALLOWED_FILES = new Set(SCREENSHOTS.map((s) => s.file));

function renderHtml() {
  const cards = SCREENSHOTS.map(
    ({ file, label }) => `
      <figure class="card">
        <img src="/docs/apercu/${encodeURIComponent(file)}" alt="${label}" loading="lazy" />
        <figcaption>${label}</figcaption>
      </figure>`
  ).join('');

  return `<!doctype html>
<html lang="fr">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>SUSPICION — The AI Detective (C11 + Raylib)</title>
  <style>
    :root {
      color-scheme: dark;
      --bg: #0f1116;
      --surface: #171a22;
      --border: #2a2f3d;
      --text: #ece9e1;
      --muted: #9aa1b2;
      --accent: #d4a656;
      --code-bg: #0b0d12;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background: var(--bg);
      color: var(--text);
      line-height: 1.5;
    }
    main {
      max-width: 1120px;
      margin: 0 auto;
      padding: 2rem 1.25rem 3rem;
    }
    header {
      border-bottom: 1px solid var(--border);
      padding-bottom: 1.25rem;
      margin-bottom: 1.75rem;
    }
    h1 {
      margin: 0 0 0.5rem;
      font-size: 1.9rem;
      letter-spacing: 0.04em;
      color: var(--accent);
    }
    .subtitle {
      margin: 0;
      color: var(--muted);
      font-size: 0.98rem;
    }
    .note {
      margin-top: 1rem;
      padding: 0.9rem 1rem;
      background: var(--surface);
      border: 1px solid var(--border);
      border-left: 3px solid var(--accent);
      border-radius: 6px;
      font-size: 0.94rem;
    }
    h2 {
      margin: 2rem 0 0.9rem;
      font-size: 1.2rem;
      color: var(--text);
    }
    pre {
      margin: 0;
      padding: 1rem;
      background: var(--code-bg);
      border: 1px solid var(--border);
      border-radius: 6px;
      overflow-x: auto;
      font-size: 0.9rem;
      color: #e6dfd1;
    }
    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: 1rem;
    }
    .card {
      margin: 0;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 6px;
      overflow: hidden;
    }
    .card img {
      display: block;
      width: 100%;
      aspect-ratio: 16 / 9;
      object-fit: cover;
      background: #0b0d12;
    }
    .card figcaption {
      padding: 0.6rem 0.8rem;
      font-size: 0.9rem;
      color: var(--muted);
    }
  </style>
</head>
<body>
  <main>
    <header>
      <h1>SUSPICION — The AI Detective</h1>
      <p class="subtitle">Native C11 &amp; Raylib project (Expert System, Minimax / Alpha-Beta, MNÉMOSYNE)</p>
      <div class="note">
        This preview server runs solely so the web preview container listens on port 3000.
        The application itself remains written in <strong>C11 + Raylib</strong> and was not migrated to JavaScript or React.
      </div>
    </header>

    <section>
      <h2>Build &amp; Run Commands (Local C11 Environment)</h2>
      <pre>make tests           # Run core &amp; regression test suite (22,305 checks, 0 failures)
make strategy-tests  # Run Minimax / Alpha-Beta &amp; Easy counter tests (386 checks, 0 failures)
make console         # Build terminal version -> code/suspicion_console
make gui             # Build Raylib GUI (requires Raylib 5.x) -> code/suspicion</pre>
    </section>

    <section>
      <h2>Original Raylib GUI Previews</h2>
      <div class="grid">${cards}
      </div>
    </section>
  </main>
</body>
</html>`;
}

const server = http.createServer((req, res) => {
  const urlPath = (req.url || '/').split('?')[0];

  if (urlPath === '/health' || urlPath === '/api/health') {
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ ok: true }));
    return;
  }

  if (urlPath === '/' || urlPath === '/index.html') {
    const html = renderHtml();
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(html);
    return;
  }

  if (urlPath.startsWith('/docs/apercu/')) {
    const rawName = decodeURIComponent(urlPath.slice('/docs/apercu/'.length));
    if (!ALLOWED_FILES.has(rawName)) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not Found');
      return;
    }
    const filePath = path.join(PREVIEW_DIR, rawName);
    fs.readFile(filePath, (err, data) => {
      if (err) {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Not Found');
        return;
      }
      res.writeHead(200, {
        'Content-Type': 'image/jpeg',
        'Cache-Control': 'public, max-age=3600',
      });
      res.end(data);
    });
    return;
  }

  res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('Not Found');
});

server.listen(PORT, HOST, () => {
  console.log(`SUSPICION preview server listening on http://${HOST}:${PORT}`);
});
