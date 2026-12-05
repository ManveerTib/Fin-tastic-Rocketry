import { createProceduralRocket, loadGLBRocket, type RocketRuntime } from './rocket/runtime';
import { MODEL_REVISION } from './rocket/manifest';
import { SITE } from '../../data/site';

export interface LoadResult {
  runtime: RocketRuntime;
  source: 'glb' | 'procedural';
}

async function warmFonts(): Promise<void> {
  // Canvas textures (wordmark, PCB silkscreen) need the real fonts loaded before drawing.
  if (!('fonts' in document)) return;
  try {
    await Promise.all([
      document.fonts.load('800 120px "Archivo Variable"'),
      document.fonts.load('600 40px "IBM Plex Mono"'),
    ]);
  } catch {
    /* fall back to system fonts */
  }
}

/**
 * Loads the model. `progress` receives a genuine 0..1 fraction: font warm-up, then real byte
 * progress for a GLB when one is present, then geometry construction.
 */
export async function loadRocket(progress: (f: number) => void): Promise<LoadResult> {
  progress(0.02);
  await warmFonts();
  progress(0.12);
  const url = `${import.meta.env.BASE_URL}models/${MODEL_REVISION.file}`;
  if (SITE.rocketModel.source !== 'procedural') {
    try {
      const runtime = await loadGLBRocket(url, (f) => progress(0.12 + f * 0.78));
      progress(0.95);
      return { runtime, source: 'glb' };
    } catch (err) {
      if (SITE.rocketModel.source === 'glb') throw err;
      // 'auto': no (valid) GLB shipped → build the procedural concept instead.
    }
  }
  progress(0.6);
  // yield once so the loader UI can paint before the synchronous geometry build
  await new Promise((r) => setTimeout(r, 0));
  const runtime = createProceduralRocket();
  progress(0.95);
  return { runtime, source: 'procedural' };
}
