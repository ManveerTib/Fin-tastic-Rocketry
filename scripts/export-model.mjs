/**
 * Exports the built-in procedural concept model as a GLB that follows the replacement contract
 * (nodes named PART_<id>, see docs/MODEL_REPLACEMENT.md). Useful as a template for CAD export and
 * to exercise the GLB loader path.
 *
 *   npm run export:model                       → docs/samples/fin-tastic-concept-rev00.glb
 *   npm run export:model -- public/models/fin-tastic-concept-rev00.glb   (make the site load it)
 *
 * Starts a temporary Vite dev server and headless Chromium (Playwright); no network access needed.
 */
import { createServer } from 'vite';
import { chromium } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const out = resolve(process.argv[2] ?? 'docs/samples/fin-tastic-concept-rev00.glb');
const server = await createServer({ server: { port: 5199, strictPort: true, host: '127.0.0.1' }, logLevel: 'error' });
await server.listen();
const browser = await chromium.launch({ executablePath: process.env.PW_CHROMIUM_PATH || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
try {
  const page = await browser.newPage();
  await page.goto('http://127.0.0.1:5199/engineering');
  await page.locator('.viewer').scrollIntoViewIfNeeded();
  await page.waitForFunction(() => !!window.__rocket || !!window.__viewer, null, { timeout: 90_000 });
  const base64 = await page.evaluate(async () => {
    const { GLTFExporter } = await import('/node_modules/three/examples/jsm/exporters/GLTFExporter.js');
    const runtime = (window.__viewer && window.__viewer.runtime) || window.__rocket;
    runtime.apply({ explode: 0, xray: 0, selected: null, hoverPart: null, wireframe: false });
    const root = runtime.root.clone(true);
    root.position.set(0, 0, 0);
    root.quaternion.identity();
    root.scale.set(1, 1, 1);
    root.updateMatrixWorld(true);
    const swap = new Map();
    root.traverse((o) => {
      if (!o.isMesh) return;
      const clone = (m) => {
        if (!swap.has(m)) {
          const c = m.clone();
          c.transparent = c.opacity < 0.999; // runtime keeps everything transparent; export honest alpha only
          swap.set(m, c);
        }
        return swap.get(m);
      };
      o.material = Array.isArray(o.material) ? o.material.map(clone) : clone(o.material);
    });
    const buf = await new GLTFExporter().parseAsync(root, { binary: true, onlyVisible: false });
    let s = '';
    const bytes = new Uint8Array(buf);
    for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
    return btoa(s);
  });
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, Buffer.from(base64, 'base64'));
  console.log(`Wrote ${out} (${(Buffer.from(base64, 'base64').length / 1024).toFixed(0)} KB)`);
} finally {
  await browser.close();
  await server.close();
}
