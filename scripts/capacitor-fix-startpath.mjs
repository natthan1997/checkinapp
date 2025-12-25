import fs from 'node:fs';
import path from 'node:path';

// Some Capacitor+iOS setups may attempt to load from `/<webDir>/`.
// Next.js export assets in this project expect to be served from the web root.
// This shim makes `/out/` immediately redirect to `/` inside the webview.

const projectRoot = process.cwd();
const shimDir = path.join(projectRoot, 'ios', 'App', 'App', 'public', 'out');
const shimFile = path.join(shimDir, 'index.html');
const iosRuntimeConfigFile = path.join(projectRoot, 'ios', 'App', 'App', 'capacitor.config.json');

fs.mkdirSync(shimDir, { recursive: true });

const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
    <meta http-equiv="refresh" content="0; url=/" />
    <title>checkin</title>
  </head>
  <body>
    <script>
      // Prefer JS redirect when available (preserves history semantics).
      location.replace('/');
    </script>
    <a href="/">Open app</a>
  </body>
</html>
`;

fs.writeFileSync(shimFile, html, 'utf8');
console.log(`[cap] ensured start-path shim: ${path.relative(projectRoot, shimFile)}`);

// Capacitor iOS loads web assets from the bundled `public/` folder.
// If `ios/App/App/capacitor.config.json` has a mismatched webDir (e.g. "out"),
// WKWebView may show a blank screen because it cannot locate index.html.
try {
  const raw = fs.readFileSync(iosRuntimeConfigFile, 'utf8');
  const parsed = JSON.parse(raw);
  if (parsed && typeof parsed === 'object') {
    if (parsed.webDir !== 'public') {
      parsed.webDir = 'public';
      fs.writeFileSync(iosRuntimeConfigFile, JSON.stringify(parsed, null, 2) + '\n', 'utf8');
      console.log(`[cap] patched iOS runtime webDir -> public: ${path.relative(projectRoot, iosRuntimeConfigFile)}`);
    }
  }
} catch (err) {
  console.warn(`[cap] could not patch iOS runtime config: ${path.relative(projectRoot, iosRuntimeConfigFile)}`);
  console.warn(err);
}
