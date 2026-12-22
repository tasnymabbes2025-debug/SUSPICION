import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const APERCU_DIR = path.join(ROOT, 'docs', 'apercu');
const PORT = Number(process.env.PORT) || 3000;

const SCREENSHOTS = [
  { file: '01_menu.jpg', title: 'Menu principal' },
  { file: '02_carte.jpg', title: 'Carte du manoir' },
  { file: '03_interrogatoire.jpg', title: 'Interrogatoire' },
  { file: '04_analyse_ia_explicable.jpg', title: 'Analyse IA explicable' },
  { file: '05_archives_dechiffrement.jpg', title: 'Archives et déchiffrement' },
  { file: '06_mnemosyne.jpg', title: 'Dialogue avec Mnémosyne' },
  { file: '07_codex.jpg', title: 'Codex IA' },
  { file: '12_resultat.jpg', title: 'Bilan final' }
];
const ALLOWED_FILES = new Set(SCREENSHOTS.map((s) => s.file));

function renderHtml() {
  const gallery = SCREENSHOTS.map(
    (s) => `
      <figure class="card">
        <img src="/apercu/${s.file}" alt="${s.title}" loading="lazy" />
        <figcaption>${s.title}</figcaption>
      </figure>`
  ).join('\n');

  return `<!doctype html>
<html lang="fr">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>SUSPICION — The AI Detective (C11)</title>
  <style>
    :root {
      color-scheme: dark;
      --bg: #080a14;
      --panel: #111528;
      --border: #2c314e;
      --gold: #d6b26a;
      --cyan: #5ce1e6;
      --text: #ece9e0;
      --muted: #a6aec4;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, sans-serif;
      background: radial-gradient(circle at top, #171b34 0%, var(--bg) 55%);
      color: var(--text);
      line-height: 1.55;
    }
    main { max-width: 1120px; margin: 0 auto; padding: 48px 24px 72px; }
    h1 {
      margin: 0 0 10px;
      font-size: clamp(2rem, 4vw, 3rem);
      letter-spacing: 0.08em;
      color: var(--gold);
    }
    h2 {
      margin: 40px 0 16px;
      font-size: 1.25rem;
      letter-spacing: 0.04em;
      color: var(--cyan);
      border-bottom: 1px solid var(--border);
      padding-bottom: 8px;
    }
    .lead { max-width: 72ch; color: var(--muted); margin: 0 0 28px; }
    .notice {
      background: rgba(214, 178, 106, 0.08);
      border: 1px solid rgba(214, 178, 106, 0.4);
      border-radius: 8px;
      padding: 14px 18px;
      margin-bottom: 28px;
      font-size: 0.95rem;
    }
    .grid-2 {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 16px;
    }
    .panel {
      background: var(--panel);
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 18px 20px;
    }
    .panel h3 { margin: 0 0 8px; font-size: 1rem; color: var(--gold); }
    .panel p, .panel li { margin: 0 0 6px; font-size: 0.92rem; color: var(--muted); }
    ul { margin: 6px 0 0; padding-left: 18px; }
    pre {
      background: #0a0d1a;
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 14px 16px;
      overflow-x: auto;
      font-size: 0.88rem;
      color: #d7e7f7;
    }
    code { color: var(--cyan); }
    .gallery {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 16px;
    }
    .card {
      margin: 0;
      background: var(--panel);
      border: 1px solid var(--border);
      border-radius: 10px;
      overflow: hidden;
    }
    .card img { display: block; width: 100%; aspect-ratio: 16 / 9; object-fit: cover; }
    .card figcaption { padding: 10px 14px; font-size: 0.9rem; color: var(--muted); }
  </style>
</head>
<body>
  <main>
    <h1>SUSPICION</h1>
    <p class="lead">
      Jeu d'enquête policière en <strong>C11</strong> (version console et interface graphique Raylib),
      intégrant uniquement les notions du cours <em>Fondements de l'IA</em> :
      agent intelligent fondé sur un modèle et l'utilité, Minimax avec élagage Alpha-Bêta,
      et système expert (faits, règles SI/ALORS, chaînage avant et arrière). Aucun Machine Learning.
    </p>

    <div class="notice">
      Cet aperçu web présente le dépôt C11 et ses captures d'écran natives (<code>docs/apercu/</code>).
      La version graphique complète nécessite <strong>Raylib 5.x</strong> et s'exécute localement avec
      <code>make gui</code> ; la version texte s'exécute avec <code>make console</code>.
    </div>

    <h2>Architecture modulaire</h2>
    <div class="grid-2">
      <div class="panel">
        <h3><code>code/core/</code></h3>
        <p>État de partie (<code>structures.h</code>), chronomètre de 600 s, barème anti-abus, indices et interrogatoires.</p>
      </div>
      <div class="panel">
        <h3><code>code/ai/</code></h3>
        <p>Système expert (<code>ai.c</code>), état public <code>StrategyState</code> et fonction d'utilité déterministe (<code>strategy_game.c</code>), Minimax / Alpha-Bêta (<code>minimax.c</code>) et dialogue Mnémosyne (<code>mnemo.c</code>).</p>
      </div>
      <div class="panel">
        <h3><code>code/investigation/</code></h3>
        <p>Pipeline d'analyse : chaînage avant, contradictions, classement des suspects et suggestions.</p>
      </div>
      <div class="panel">
        <h3><code>code/interface/</code> &amp; <code>code/screens/</code></h3>
        <p>Boucle Raylib, thème HUD, polices OFL (<code>code/assets/fonts/</code>) et écrans Enquête, Lore, Codex et IA Stratégique / Défis.</p>
      </div>
      <div class="panel">
        <h3><code>code/systems/</code></h3>
        <p>Profil et sauvegardes, archives narratives, 32 fiches Codex et quiz, chiffrements (César, clôture, Vigenère) et utilitaires de texte déterministes.</p>
      </div>
      <div class="panel">
        <h3><code>code/tests/</code></h3>
        <p>Suite principale (18 656 vérifications) et suite stratégique Minimax / Alpha-Bêta / utilité (320 vérifications).</p>
      </div>
    </div>

    <h2>Compilation et tests</h2>
    <pre><code>make console         # Version texte interactive -> ./code/suspicion_console
make tests           # Suite principale (code/tests/tests.c)
make strategy-tests  # Suite stratégique (code/tests/tests_strategy.c)
make gui             # Version graphique Raylib -> ./code/suspicion
make debug           # Compilation debug (-g -O0)
make release         # Compilation release (-O2 -DNDEBUG)</code></pre>

    <h2>Captures de l'application native</h2>
    <section class="gallery">
      ${gallery}
    </section>
  </main>
</body>
</html>`;
}

const server = http.createServer((req, res) => {
  const urlPath = (req.url || '/').split('?')[0];

  if (urlPath === '/' || urlPath === '/index.html') {
    const html = renderHtml();
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(html);
    return;
  }

  if (urlPath.startsWith('/apercu/')) {
    const filename = urlPath.slice('/apercu/'.length);
    if (!ALLOWED_FILES.has(filename)) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not found');
      return;
    }
    const filePath = path.join(APERCU_DIR, filename);
    fs.readFile(filePath, (err, data) => {
      if (err) {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Not found');
        return;
      }
      res.writeHead(200, { 'Content-Type': 'image/jpeg' });
      res.end(data);
    });
    return;
  }

  if (urlPath === '/healthz') {
    res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('ok');
    return;
  }

  res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('Not found');
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`SUSPICION C11 preview server listening on http://localhost:${PORT}`);
});
