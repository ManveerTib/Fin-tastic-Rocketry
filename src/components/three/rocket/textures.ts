import * as THREE from 'three';

/**
 * All textures are drawn procedurally on a canvas — no image files, nothing that can go missing.
 * Each function lazily creates its texture once per call site; callers own disposal.
 */

function canvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')!];
}

function finish(c: HTMLCanvasElement, srgb = true): THREE.CanvasTexture {
  const t = new THREE.CanvasTexture(c);
  t.anisotropy = 8;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.needsUpdate = true;
  return t;
}

/** Wordmark decal that reads along the rocket axis. Cylinder UV: u around, v along (bottom→top). */
export function wordmarkTexture(): THREE.CanvasTexture {
  const [c, g] = canvas(2048, 512);
  g.clearRect(0, 0, c.width, c.height);
  // Draw upright, then the decal geometry is oriented so +u runs along the axis.
  g.fillStyle = '#142743';
  g.textBaseline = 'middle';
  g.font = '800 250px "Archivo Variable", "Arial Narrow", Arial, sans-serif';
  const text = 'FIN-TASTIC';
  g.textAlign = 'left';
  // slight condensed look via horizontal scaling
  g.save();
  g.translate(150, 190);
  g.scale(0.92, 1);
  g.fillText(text, 0, 0);
  g.restore();
  // small fin glyph
  g.fillStyle = '#b88a3e';
  g.beginPath();
  g.moveTo(1890, 330);
  g.lineTo(1930, 90);
  g.lineTo(1975, 90);
  g.lineTo(1975, 330);
  g.closePath();
  g.fill();
  g.fillStyle = '#142743';
  g.font = '600 62px "IBM Plex Mono", ui-monospace, monospace';
  g.fillText('ROCKETRY  /  CONCEPT ASSEMBLY  /  REV 00', 154, 395);
  return finish(c);
}

export function stripeTexture(label: string): THREE.CanvasTexture {
  const [c, g] = canvas(1024, 128);
  g.clearRect(0, 0, c.width, c.height);
  g.fillStyle = '#142743';
  g.font = '600 54px "IBM Plex Mono", ui-monospace, monospace';
  g.textBaseline = 'middle';
  g.fillText(label, 24, 64);
  return finish(c);
}

/** Printed-circuit-board top face: soldermask, traces, pads, silkscreen. Aspect 1 : 2.2 */
export function pcbTexture(base = '#14573a', trace = '#1f7a52', seed = 7, label = 'FT-AV  CONCEPT  REV00'): THREE.CanvasTexture {
  const W = 512;
  const H = 1126;
  const [c, g] = canvas(W, H);
  g.fillStyle = base;
  g.fillRect(0, 0, W, H);
  // subtle soldermask mottling
  let s = seed;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 1800; i++) {
    g.fillStyle = `rgba(255,255,255,${0.012 * rnd()})`;
    g.fillRect(rnd() * W, rnd() * H, 2 + rnd() * 6, 2 + rnd() * 6);
  }
  // routed traces (orthogonal with 45° jogs)
  g.strokeStyle = trace;
  g.lineWidth = 5;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  for (let i = 0; i < 46; i++) {
    let x = 30 + rnd() * (W - 60);
    let y = 30 + rnd() * (H - 60);
    g.beginPath();
    g.moveTo(x, y);
    for (let k = 0; k < 4; k++) {
      const horizontal = rnd() > 0.5;
      const d = (rnd() - 0.5) * 220;
      if (horizontal) x = Math.min(W - 24, Math.max(24, x + d));
      else y = Math.min(H - 24, Math.max(24, y + d));
      g.lineTo(x, y);
      const j = 12 + rnd() * 18;
      x = Math.min(W - 24, Math.max(24, x + (rnd() > 0.5 ? j : -j)));
      y = Math.min(H - 24, Math.max(24, y + j));
      g.lineTo(x, y);
    }
    g.stroke();
  }
  // plated pads
  for (let i = 0; i < 90; i++) {
    const x = 28 + rnd() * (W - 56);
    const y = 28 + rnd() * (H - 56);
    g.fillStyle = '#c9a85a';
    g.beginPath();
    g.arc(x, y, 6 + rnd() * 4, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = base;
    g.beginPath();
    g.arc(x, y, 2.4, 0, Math.PI * 2);
    g.fill();
  }
  // silkscreen
  g.strokeStyle = 'rgba(236,236,226,0.85)';
  g.lineWidth = 3;
  g.strokeRect(14, 14, W - 28, H - 28);
  g.fillStyle = 'rgba(236,236,226,0.9)';
  g.font = '600 26px "IBM Plex Mono", ui-monospace, monospace';
  g.save();
  g.translate(W - 38, H - 40);
  g.rotate(-Math.PI / 2);
  g.fillText(label, 0, 0);
  g.restore();
  g.font = '600 20px "IBM Plex Mono", ui-monospace, monospace';
  ['U1', 'C1', 'C2', 'J1', 'J2', 'SW1'].forEach((t, i) => g.fillText(t, 44 + (i % 2) * 280, 120 + i * 150));
  return finish(c);
}

/** Cylindrical label for the motor sleeve (repeats around the circumference). */
export function motorLabelTexture(): THREE.CanvasTexture {
  const [c, g] = canvas(1024, 256);
  g.fillStyle = '#17191d';
  g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = '#e8e6df';
  g.font = '700 64px "IBM Plex Mono", ui-monospace, monospace';
  g.textBaseline = 'middle';
  g.fillText('MOTOR  /  EXTERIOR REP.', 36, 78);
  g.font = '500 36px "IBM Plex Mono", ui-monospace, monospace';
  g.fillStyle = '#b88a3e';
  g.fillText('ILLUSTRATIVE ONLY — NO PERFORMANCE DATA', 36, 150);
  // barcode-like stripes
  g.fillStyle = '#e8e6df';
  let x = 560;
  for (let i = 0; i < 60; i++) {
    const w = 2 + ((i * 7) % 5);
    g.fillRect(x, 190, w, 46);
    x += w + 3 + ((i * 3) % 4);
    if (x > 980) break;
  }
  return finish(c);
}

/** Soft vertical brushed-metal roughness variation. */
export function brushedTexture(): THREE.CanvasTexture {
  const [c, g] = canvas(256, 256);
  g.fillStyle = '#808080';
  g.fillRect(0, 0, 256, 256);
  let s = 3;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 700; i++) {
    const v = 110 + Math.floor(rnd() * 70);
    g.fillStyle = `rgba(${v},${v},${v},0.35)`;
    g.fillRect(rnd() * 256, 0, 1 + rnd() * 1.5, 256);
  }
  const t = finish(c, false);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
