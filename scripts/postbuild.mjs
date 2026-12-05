// GitHub Pages has no SPA fallback: serving index.html as 404.html makes deep links
// (e.g. /engineering) boot the router instead of showing a hard 404.
import { copyFileSync, existsSync } from 'node:fs';
if (existsSync('dist/index.html')) {
  copyFileSync('dist/index.html', 'dist/404.html');
  console.log('postbuild: dist/404.html written (SPA fallback)');
}
