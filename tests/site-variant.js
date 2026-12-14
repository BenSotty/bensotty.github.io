// Builds and serves a throwaway copy of the site with changed data, for tests that
// check what a data setting does (e.g. absence.active in me.yml). Each copy lives in
// a temporary folder, has its own small static server, and is deleted by close().
const { execFileSync } = require('node:child_process');
const { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } = require('node:fs');
const http = require('node:http');
const os = require('node:os');
const path = require('node:path');
const { parseDocument } = require('yaml');
const { BUILD_DIR, ROOT } = require('./helpers');

// Serves a folder like GitHub Pages: /page also finds page.html and page/index.html
function startServer(dir) {
  const server = http.createServer((request, response) => {
    const urlPath = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    const candidates = [urlPath, `${urlPath}.html`, path.join(urlPath, 'index.html')].map((file) => path.join(dir, file));
    const file = candidates.find((candidate) => candidate.startsWith(dir) && existsSync(candidate) && statSync(candidate).isFile());

    if (!file) {
      response.writeHead(404).end();
      return;
    }

    const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.woff': 'font/woff' };

    response.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream' });
    response.end(readFileSync(file));
  });

  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve(server)));
}

// changes: { 'me.yml': { 'absence.active': true } }
async function buildSiteVariant(changes) {
  const tmp = mkdtempSync(path.join(os.tmpdir(), 'site-variant-'));
  const source = path.join(tmp, 'docs');
  const dest = path.join(tmp, 'site');

  cpSync(path.join(ROOT, 'docs'), source, { recursive: true });

  for (const [file, values] of Object.entries(changes)) {
    const dataPath = path.join(source, '_data', file);
    const document = parseDocument(readFileSync(dataPath, 'utf8'));

    for (const [key, value] of Object.entries(values)) {
      document.setIn(key.split('.'), value);
    }
    writeFileSync(dataPath, document.toString());
  }

  const server = await startServer(dest);
  const url = `http://127.0.0.1:${server.address().port}`;
  const configPath = path.join(tmp, '_config.variant.yml');

  writeFileSync(configPath, `url: ${url}\n`);
  execFileSync('bundle', ['exec', 'jekyll', 'build', '--quiet', '--config', `_config.yml,${configPath}`, '-s', source, '-d', dest], { cwd: ROOT });
  // Same CSS and JS as the main test build
  cpSync(path.join(BUILD_DIR, 'dist'), path.join(dest, 'dist'), { recursive: true });

  return {
    url,
    close: () => {
      server.close();
      rmSync(tmp, { recursive: true, force: true });
    },
  };
}

module.exports = { buildSiteVariant };
