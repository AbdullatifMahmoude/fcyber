// Ultra-clean procedural 3D Hardware & Security Model Library for fcyber.
// Zero external asset downloads, zero bloom/reflector overhead, razor-sharp 512px typography.

import * as THREE from 'three';
import type { PickEvent } from '../components/ThreeViewport';

/* -------------------------------------------------------------------------- */
/* Texture Caches                                                             */
/* -------------------------------------------------------------------------- */

const labelCache = new Map<string, THREE.CanvasTexture>();
const screenCache = new Map<string, THREE.CanvasTexture>();
const MAX_CACHE = 260;

function trimCache(map: Map<string, THREE.CanvasTexture>) {
  if (map.size >= MAX_CACHE) {
    const first = map.keys().next().value;
    if (first) {
      map.get(first)?.dispose();
      map.delete(first);
    }
  }
}

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function fitFontSize(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxW: number,
  startSize: number,
  minSize: number,
  weight: string,
  family: string
): number {
  let size = startSize;
  while (size > minSize) {
    ctx.font = `${weight} ${size}px ${family}`;
    if (ctx.measureText(text).width <= maxW) return size;
    size -= 2;
  }
  return minSize;
}

/* -------------------------------------------------------------------------- */
/* 1. Razor-Sharp Aspect-Matched Sprite Badge (Fixes Pixelated 3D Text!)      */
/* -------------------------------------------------------------------------- */

export interface LabelOpts {
  bg?: string;
  fg?: string;
  accent?: string;
  width?: number;
  subColor?: string;
  pick?: PickEvent;
}

export function createCrispLabelSprite(
  title: string,
  subtitle = '',
  opts?: LabelOpts
): THREE.Sprite {
  const hasSub = subtitle.trim().length > 0;
  const W = 512;
  const H = hasSub ? 160 : 112;
  const bg = opts?.bg ?? '#0f172a';
  const fg = opts?.fg ?? '#f8fafc';
  const accent = opts?.accent ?? '#38bdf8';
  const subColor = opts?.subColor ?? '#cbd5e1';

  const key = `${title}|${subtitle}|${bg}|${fg}|${accent}|${subColor}`;
  let tex = labelCache.get(key);
  if (!tex) {
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d')!;
    ctx.clearRect(0, 0, W, H);

    // Rounded dark pill background with crisp accent border
    roundRectPath(ctx, 8, 8, W - 16, H - 16, 26);
    ctx.fillStyle = bg;
    ctx.globalAlpha = 0.94;
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.lineWidth = 5;
    ctx.strokeStyle = accent;
    ctx.stroke();

    // Crisp side indicator pill
    roundRectPath(ctx, 24, 28, 10, H - 56, 5);
    ctx.fillStyle = accent;
    ctx.fill();

    const family = '"Inter", "Segoe UI", system-ui, -apple-system, sans-serif';
    const maxTextW = W - 76;

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    if (hasSub) {
      const tSize = fitFontSize(ctx, title, maxTextW, 44, 24, '700', family);
      ctx.font = `700 ${tSize}px ${family}`;
      ctx.fillStyle = fg;
      ctx.fillText(title, W / 2 + 6, H * 0.37);

      const sSize = fitFontSize(ctx, subtitle, maxTextW, 27, 17, '600', family);
      ctx.font = `600 ${sSize}px ${family}`;
      ctx.fillStyle = subColor;
      ctx.fillText(subtitle, W / 2 + 6, H * 0.72);
    } else {
      const tSize = fitFontSize(ctx, title, maxTextW, 48, 26, '700', family);
      ctx.font = `700 ${tSize}px ${family}`;
      ctx.fillStyle = fg;
      ctx.fillText(title, W / 2 + 6, H / 2 + 2);
    }

    tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.generateMipmaps = true;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.anisotropy = 4;
    tex.userData.cached = true;
    trimCache(labelCache);
    labelCache.set(key, tex);
  }

  const mat = new THREE.SpriteMaterial({
    map: tex,
    transparent: true,
    depthTest: true,
    depthWrite: false,
  });
  const sprite = new THREE.Sprite(mat);
  const worldW = opts?.width ?? 2.05;
  sprite.scale.set(worldW, worldW * (H / W), 1);
  if (opts?.pick) sprite.userData.pick = opts.pick;
  return sprite;
}

/* -------------------------------------------------------------------------- */
/* 2. High-Res Monitor / Laptop Screen Display Canvas (512 x 320)             */
/* -------------------------------------------------------------------------- */

export type ScreenTheme =
  | 'normal'
  | 'alert'
  | 'ransom'
  | 'terminal'
  | 'bank'
  | 'bankHack'
  | 'code'
  | 'chat'
  | 'admin'
  | 'linux';

export function createScreenTexture(theme: ScreenTheme, headline?: string): THREE.CanvasTexture {
  const key = `${theme}|${headline ?? ''}`;
  const hit = screenCache.get(key);
  if (hit) return hit;

  const W = 512;
  const H = 320;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;

  const palette: Record<ScreenTheme, { bg: string; bar: string; fg: string; accent: string }> = {
    normal: { bg: '#0b192c', bar: '#162d4a', fg: '#e2e8f0', accent: '#38bdf8' },
    alert: { bg: '#260b10', bar: '#5f141e', fg: '#fecaca', accent: '#ef4444' },
    ransom: { bg: '#450a0a', bar: '#7f1d1d', fg: '#fef2f2', accent: '#fbbf24' },
    terminal: { bg: '#090d12', bar: '#1f2937', fg: '#4ade80', accent: '#ef4444' },
    bank: { bg: '#06261d', bar: '#0f4c3a', fg: '#d1fae5', accent: '#34d399' },
    bankHack: { bg: '#300b13', bar: '#641323', fg: '#fecaca', accent: '#f97316' },
    code: { bg: '#0f172a', bar: '#1e293b', fg: '#93c5fd', accent: '#38bdf8' },
    chat: { bg: '#0d2233', bar: '#075e54', fg: '#ecfdf5', accent: '#25d366' },
    admin: { bg: '#2b1806', bar: '#78350f', fg: '#fef3c7', accent: '#f59e0b' },
    linux: { bg: '#0a0f14', bar: '#1c2530', fg: '#22c55e', accent: '#38bdf8' },
  };

  const p = palette[theme];
  ctx.fillStyle = p.bg;
  ctx.fillRect(0, 0, W, H);

  // Top title bar
  ctx.fillStyle = p.bar;
  ctx.fillRect(0, 0, W, 38);
  ['#ef4444', '#f59e0b', '#22c55e'].forEach((c, i) => {
    ctx.beginPath();
    ctx.arc(24 + i * 22, 19, 6, 0, Math.PI * 2);
    ctx.fillStyle = c;
    ctx.fill();
  });

  ctx.font = '700 22px "JetBrains Mono", "Segoe UI", monospace';
  ctx.fillStyle = p.accent;
  ctx.textAlign = 'left';
  ctx.fillText(headline ?? theme.toUpperCase(), 98, 26);

  // Theme-specific content
  ctx.font = '600 20px "JetBrains Mono", monospace';
  if (theme === 'ransom') {
    ctx.fillStyle = p.accent;
    ctx.textAlign = 'center';
    ctx.font = '700 42px "Segoe UI", sans-serif';
    ctx.fillText('LOCKED!', W / 2, 128);
    ctx.font = '600 22px "JetBrains Mono", monospace';
    ctx.fillStyle = '#ffffff';
    ctx.fillText('FILES ENCRYPTED', W / 2, 182);
    ctx.fillStyle = '#fca5a5';
    ctx.fillText('RANSOMWARE ACTIVE', W / 2, 224);
  } else if (theme === 'bank' || theme === 'bankHack') {
    ctx.fillStyle = '#cbd5e1';
    ctx.textAlign = 'center';
    ctx.font = '600 24px "Segoe UI", sans-serif';
    ctx.fillText('BANK TRANSFER', W / 2, 108);
    ctx.font = '700 62px "JetBrains Mono", monospace';
    ctx.fillStyle = theme === 'bank' ? '#34d399' : '#f87171';
    ctx.fillText(theme === 'bank' ? '$100' : '$1,000!', W / 2, 192);
    ctx.font = '600 20px "Segoe UI", sans-serif';
    ctx.fillStyle = theme === 'bank' ? '#a7f3d0' : '#fca5a5';
    ctx.fillText(theme === 'bank' ? 'VERIFIED OK' : 'TAMPERED!', W / 2, 250);
  } else if (theme === 'terminal' || theme === 'linux') {
    const lines =
      theme === 'linux'
        ? ['$ ls -l secret.txt', '-rwxrw-r-- analyst', '$ chmod 764 file', '$ sudo chkrootkit']
        : ['> nmap -sS 10.0.0.0', '> OPEN 22, 80, 443', '> exploit --target', '> ACCESS GRANTED'];
    ctx.fillStyle = p.fg;
    lines.forEach((ln, idx) => ctx.fillText(ln, 26, 92 + idx * 48));
  } else if (theme === 'code') {
    const lines = ['func verify(input) {', '  stmt := db.Prepare()', '  sanitize(input)', '  return ok', '}'];
    ctx.fillStyle = '#93c5fd';
    lines.forEach((ln, idx) => ctx.fillText(ln, 26, 86 + idx * 42));
  } else if (theme === 'chat') {
    roundRectPath(ctx, 28, 72, 260, 56, 16);
    ctx.fillStyle = '#1f2c34';
    ctx.fill();
    roundRectPath(ctx, 210, 150, 270, 56, 16);
    ctx.fillStyle = '#005c4b';
    ctx.fill();
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '600 20px "Segoe UI", sans-serif';
    ctx.fillText('E2EE Message', 52, 108);
    ctx.fillText('Encrypted OK', 240, 186);
  } else {
    // Clean dashboard widgets for normal/alert/admin
    for (let i = 0; i < 3; i++) {
      roundRectPath(ctx, 28 + i * 158, 68, 140, 82, 12);
      ctx.fillStyle = 'rgba(255,255,255,0.06)';
      ctx.fill();
      ctx.fillStyle = p.accent;
      ctx.fillRect(42 + i * 158, 118, 96, 12);
    }
    roundRectPath(ctx, 28, 174, W - 56, 112, 12);
    ctx.fillStyle = 'rgba(255,255,255,0.05)';
    ctx.fill();
    ctx.fillStyle = p.fg;
    ctx.font = '700 28px "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(
      theme === 'alert' ? 'THREAT DETECTED' : theme === 'admin' ? 'ADMIN ELEVATED' : 'SYSTEM SECURE',
      W / 2,
      240
    );
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.anisotropy = 4;
  tex.userData.cached = true;
  trimCache(screenCache);
  screenCache.set(key, tex);
  return tex;
}

/* -------------------------------------------------------------------------- */
/* Helpers                                                                    */
/* -------------------------------------------------------------------------- */

function stdMat(
  color: number,
  roughness = 0.44,
  metalness = 0.14,
  emissive = 0x000000,
  emissiveIntensity = 0,
  opacity = 1
): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color,
    roughness,
    metalness,
    emissive,
    emissiveIntensity,
    transparent: opacity < 1,
    opacity,
  });
}

export function tagPickable(obj: THREE.Object3D, pick: PickEvent): void {
  obj.userData.pick = pick;
}

/* -------------------------------------------------------------------------- */
/* 3. Real Desktop PC Workstation                                             */
/* -------------------------------------------------------------------------- */

export function createDesktopPC(opts?: {
  screen?: ScreenTheme;
  headline?: string;
  accent?: number;
  chassisColor?: number;
  scale?: number;
  pick?: PickEvent;
}): THREE.Group {
  const g = new THREE.Group();
  const chassis = opts?.chassisColor ?? 0x334155;
  const accent = opts?.accent ?? 0x38bdf8;
  const dark = 0x1e293b;

  // Base desk mat
  const matPad = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.04, 1.08), stdMat(0x1e293b, 0.85, 0.05));
  matPad.position.set(0, 0.02, 0.06);
  g.add(matPad);

  // Monitor base & neck
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.04, 0.34), stdMat(0x475569, 0.4, 0.5));
  base.position.set(-0.2, 0.06, -0.14);
  const neck = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.34, 0.06), stdMat(0x64748b, 0.38, 0.55));
  neck.position.set(-0.2, 0.24, -0.22);
  g.add(base, neck);

  // Widescreen thin-bezel monitor
  const bezel = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.66, 0.06), stdMat(dark, 0.42, 0.35));
  bezel.position.set(-0.2, 0.58, -0.16);
  g.add(bezel);

  const screenMat = new THREE.MeshBasicMaterial({
    map: createScreenTexture(opts?.screen ?? 'normal', opts?.headline),
  });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.98, 0.58), screenMat);
  screen.position.set(-0.2, 0.58, -0.128);
  g.add(screen);

  // Metallic Tower PC Case
  const tower = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.78, 0.72), stdMat(chassis, 0.42, 0.32));
  tower.position.set(0.62, 0.43, -0.06);
  g.add(tower);

  // Tower front panel vent grille & power LED
  for (let i = 0; i < 4; i++) {
    const slot = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.03, 0.02), stdMat(0x0f172a, 0.7, 0.1));
    slot.position.set(0.62, 0.2 + i * 0.07, 0.305);
    g.add(slot);
  }
  const led = new THREE.Mesh(
    new THREE.SphereGeometry(0.032, 10, 10),
    stdMat(accent, 0.25, 0.1, accent, 0.85)
  );
  led.position.set(0.62, 0.7, 0.305);
  led.name = 'statusLed';
  g.add(led);

  // Slim keyboard
  const kb = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.035, 0.26), stdMat(0x475569, 0.55, 0.2));
  kb.position.set(-0.2, 0.058, 0.26);
  const keyArea = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.02, 0.18), stdMat(0x0f172a, 0.7, 0.1));
  keyArea.position.set(-0.2, 0.078, 0.26);
  g.add(kb, keyArea);

  // Mouse
  const mouse = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.05, 6, 10), stdMat(0x64748b, 0.38, 0.25));
  mouse.rotation.x = Math.PI / 2;
  mouse.scale.set(1, 1, 0.65);
  mouse.position.set(0.32, 0.058, 0.26);
  g.add(mouse);

  if (opts?.scale) g.scale.setScalar(opts.scale);
  if (opts?.pick) tagPickable(g, opts.pick);
  return g;
}

/* -------------------------------------------------------------------------- */
/* 4. Real Hinged Laptop                                                      */
/* -------------------------------------------------------------------------- */

export function createLaptop(opts?: {
  screen?: ScreenTheme;
  headline?: string;
  bodyColor?: number;
  accent?: number;
  scale?: number;
  pick?: PickEvent;
}): THREE.Group {
  const g = new THREE.Group();
  const body = opts?.bodyColor ?? 0x475569;

  const base = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.055, 0.8), stdMat(body, 0.36, 0.55));
  base.position.set(0, 0.03, 0);
  g.add(base);

  const kb = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.015, 0.36), stdMat(0x0f172a, 0.75, 0.1));
  kb.position.set(0, 0.062, -0.06);
  const pad = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.01, 0.18), stdMat(0x334155, 0.4, 0.3));
  pad.position.set(0, 0.061, 0.25);
  g.add(kb, pad);

  // Hinged lid angled at 108 deg
  const lidGroup = new THREE.Group();
  lidGroup.position.set(0, 0.055, -0.39);
  lidGroup.rotation.x = -0.3;

  const lid = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.76, 0.045), stdMat(body, 0.36, 0.55));
  lid.position.set(0, 0.38, 0);
  lidGroup.add(lid);

  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(1.06, 0.66),
    new THREE.MeshBasicMaterial({ map: createScreenTexture(opts?.screen ?? 'normal', opts?.headline) })
  );
  screen.position.set(0, 0.38, 0.025);
  lidGroup.add(screen);

  // Accent strip on back of lid
  if (opts?.accent) {
    const strip = new THREE.Mesh(
      new THREE.BoxGeometry(0.4, 0.05, 0.01),
      stdMat(opts.accent, 0.3, 0.2, opts.accent, 0.65)
    );
    strip.position.set(0, 0.38, -0.028);
    lidGroup.add(strip);
  }

  g.add(lidGroup);
  if (opts?.scale) g.scale.setScalar(opts.scale);
  if (opts?.pick) tagPickable(g, opts.pick);
  return g;
}

/* -------------------------------------------------------------------------- */
/* 5. Real Dual-Monitor Hacker Rig (Attacker / C2 Operator)                   */
/* -------------------------------------------------------------------------- */

export function createHackerRig(opts?: { scale?: number; withDish?: boolean; pick?: PickEvent }): THREE.Group {
  const g = new THREE.Group();

  const desk = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.08, 0.95), stdMat(0x111827, 0.65, 0.2));
  desk.position.set(0, 0.04, 0);
  g.add(desk);

  // Dual angled red terminal monitors
  [-0.45, 0.45].forEach((x, i) => {
    const mGroup = new THREE.Group();
    mGroup.position.set(x, 0.56, -0.14);
    mGroup.rotation.y = i === 0 ? 0.22 : -0.22;
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.54, 0.05), stdMat(0x090d16, 0.4, 0.3));
    const scr = new THREE.Mesh(
      new THREE.PlaneGeometry(0.76, 0.46),
      new THREE.MeshBasicMaterial({ map: createScreenTexture('terminal', i === 0 ? 'EXPLOIT' : 'C2 SHELL') })
    );
    scr.position.z = 0.028;
    const neck = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.3, 0.06), stdMat(0x334155, 0.4, 0.5));
    neck.position.set(0, -0.34, -0.05);
    mGroup.add(frame, scr, neck);
    g.add(mGroup);
  });

  // Crimson-accented attacker tower
  const tower = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.66, 0.58), stdMat(0x1f2937, 0.45, 0.3));
  tower.position.set(0.78, 0.41, 0.08);
  const strip = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.5, 0.02), stdMat(0xef4444, 0.3, 0.1, 0xdc2626, 0.9));
  strip.position.set(0.78, 0.41, 0.375);
  g.add(tower, strip);

  if (opts?.withDish) {
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.65, 10), stdMat(0x475569, 0.4, 0.5));
    mast.position.set(-0.78, 0.4, 0.2);
    const dish = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.45), stdMat(0x94a3b8, 0.35, 0.6));
    dish.position.set(-0.78, 0.72, 0.2);
    dish.rotation.x = Math.PI * 0.75;
    g.add(mast, dish);
  }

  if (opts?.scale) g.scale.setScalar(opts.scale);
  if (opts?.pick) tagPickable(g, opts.pick);
  return g;
}

/* -------------------------------------------------------------------------- */
/* 6. Real 42U Enterprise Server Rack                                         */
/* -------------------------------------------------------------------------- */

export function createServerRack(opts?: {
  state?: 'healthy' | 'stressed' | 'compromised' | 'hardened';
  units?: number;
  scale?: number;
  pick?: PickEvent;
}): THREE.Group {
  const g = new THREE.Group();
  const state = opts?.state ?? 'healthy';
  const units = opts?.units ?? 5;
  const h = 0.4 + units * 0.38;

  const ledColor =
    state === 'compromised' ? 0xef4444 : state === 'stressed' ? 0xf59e0b : state === 'hardened' ? 0x38bdf8 : 0x22c55e;

  // Main cabinet body
  const cabinet = new THREE.Mesh(new THREE.BoxGeometry(1.18, h, 0.96), stdMat(0x1e293b, 0.48, 0.42));
  cabinet.position.y = h / 2;
  g.add(cabinet);

  // Side accent trim rails
  [-0.56, 0.56].forEach((x) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.06, h + 0.04, 1.0), stdMat(0x334155, 0.35, 0.65));
    rail.position.set(x, h / 2, 0);
    g.add(rail);
  });

  // Stacked Blade Server Units
  for (let i = 0; i < units; i++) {
    const y = 0.28 + i * 0.38;
    const blade = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.3, 0.05), stdMat(0x0f172a, 0.4, 0.45));
    blade.position.set(0, y, 0.475);
    g.add(blade);

    // Chrome rack handles
    [-0.44, 0.44].forEach((hx) => {
      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.18, 0.05), stdMat(0x94a3b8, 0.25, 0.85));
      handle.position.set(hx, y, 0.515);
      g.add(handle);
    });

    // Vent slots (drive bays)
    for (let v = 0; v < 4; v++) {
      const bay = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.02), stdMat(0x334155, 0.5, 0.3));
      bay.position.set(-0.22 + v * 0.16, y, 0.5);
      g.add(bay);
    }

    // Status LED dots
    for (let l = 0; l < 2; l++) {
      const dot = new THREE.Mesh(
        new THREE.SphereGeometry(0.024, 8, 8),
        stdMat(l === 0 ? ledColor : state === 'healthy' ? 0x38bdf8 : ledColor, 0.2, 0.1, ledColor, 0.9)
      );
      dot.position.set(0.32 + l * 0.06, y + 0.05, 0.505);
      g.add(dot);
    }
  }

  // Top cap bezel
  const cap = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.08, 1.02), stdMat(0x475569, 0.35, 0.55));
  cap.position.y = h + 0.04;
  g.add(cap);

  if (opts?.scale) g.scale.setScalar(opts.scale);
  if (opts?.pick) tagPickable(g, opts.pick);
  return g;
}

/* -------------------------------------------------------------------------- */
/* 7. Real Enterprise Wi-Fi Router                                            */
/* -------------------------------------------------------------------------- */

export function createRouter(opts?: { color?: number; scale?: number; pick?: PickEvent }): THREE.Group {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.26, 0.82), stdMat(opts?.color ?? 0x0f766e, 0.38, 0.45));
  body.position.y = 0.16;
  g.add(body);

  // Rubber feet
  [[-0.5, -0.3], [0.5, -0.3], [-0.5, 0.3], [0.5, 0.3]].forEach(([x, z]) => {
    const f = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.04, 8), stdMat(0x0f172a, 0.9, 0));
    f.position.set(x, 0.02, z);
    g.add(f);
  });

  // 3 Angled Antennas
  [-0.44, 0, 0.44].forEach((x, i) => {
    const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.036, 0.72, 10), stdMat(0x1e293b, 0.45, 0.3));
    ant.position.set(x, 0.56, -0.32);
    ant.rotation.z = i === 0 ? 0.18 : i === 2 ? -0.18 : 0;
    g.add(ant);
  });

  // Front LED bar
  for (let i = 0; i < 5; i++) {
    const led = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.04, 0.02),
      stdMat(i === 0 ? 0x22c55e : 0x38bdf8, 0.2, 0.1, i === 0 ? 0x22c55e : 0x38bdf8, 0.9)
    );
    led.position.set(-0.36 + i * 0.18, 0.18, 0.415);
    g.add(led);
  }

  // Rear RJ45 ports
  for (let i = 0; i < 4; i++) {
    const port = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.1, 0.03), stdMat(0x0f172a, 0.6, 0.2));
    port.position.set(-0.3 + i * 0.2, 0.14, -0.415);
    g.add(port);
  }

  if (opts?.scale) g.scale.setScalar(opts.scale);
  if (opts?.pick) tagPickable(g, opts.pick);
  return g;
}

/* -------------------------------------------------------------------------- */
/* 8. Sculpted 3D Heraldic Shield Emblem                                      */
/* -------------------------------------------------------------------------- */

export function createShieldEmblem(opts?: {
  color?: number;
  trim?: number;
  scale?: number;
  pick?: PickEvent;
}): THREE.Group {
  const g = new THREE.Group();
  const s = new THREE.Shape();
  s.moveTo(0, 0.72);
  s.quadraticCurveTo(0.56, 0.62, 0.62, 0.44);
  s.quadraticCurveTo(0.62, -0.22, 0, -0.78);
  s.quadraticCurveTo(-0.62, -0.22, -0.62, 0.44);
  s.quadraticCurveTo(-0.56, 0.62, 0, 0.72);

  const outerGeo = new THREE.ExtrudeGeometry(s, {
    depth: 0.14,
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: 0.045,
    bevelThickness: 0.045,
  });
  outerGeo.center();
  const outer = new THREE.Mesh(outerGeo, stdMat(opts?.trim ?? 0xe2e8f0, 0.25, 0.8));
  g.add(outer);

  const innerGeo = new THREE.ExtrudeGeometry(s, {
    depth: 0.17,
    bevelEnabled: false,
  });
  innerGeo.center();
  innerGeo.scale(0.8, 0.8, 1);
  const inner = new THREE.Mesh(
    innerGeo,
    stdMat(opts?.color ?? 0x2563eb, 0.34, 0.35, opts?.color ?? 0x2563eb, 0.22)
  );
  g.add(inner);

  if (opts?.scale) g.scale.setScalar(opts.scale);
  if (opts?.pick) tagPickable(g, opts.pick);
  return g;
}

/* -------------------------------------------------------------------------- */
/* 9. Real Brick-Wall + Shield Firewall Appliance                             */
/* -------------------------------------------------------------------------- */

export function createFirewallAppliance(opts?: { scale?: number; pick?: PickEvent }): THREE.Group {
  const g = new THREE.Group();

  // Steel base plinth
  const base = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.14, 0.65), stdMat(0x334155, 0.4, 0.55));
  base.position.y = 0.07;
  g.add(base);

  // Staggered 3D brick wall
  const brickColors = [0xb91c1c, 0xc2410c, 0x991b1b];
  const rows = 5;
  for (let r = 0; r < rows; r++) {
    const count = r % 2 === 0 ? 4 : 3;
    const brickW = 0.38;
    const startX = -((count - 1) * (brickW + 0.035)) / 2;
    for (let c = 0; c < count; c++) {
      const b = new THREE.Mesh(
        new THREE.BoxGeometry(brickW, 0.21, 0.42),
        stdMat(brickColors[(r + c) % brickColors.length], 0.68, 0.08)
      );
      b.position.set(startX + c * (brickW + 0.035), 0.26 + r * 0.24, 0);
      g.add(b);
    }
  }

  // Heraldic Shield mounted front & back
  const shieldFront = createShieldEmblem({ color: 0x0ea5e9, trim: 0xf1f5f9, scale: 0.58 });
  shieldFront.position.set(0, 0.8, 0.28);
  g.add(shieldFront);

  const shieldBack = createShieldEmblem({ color: 0x0ea5e9, trim: 0xf1f5f9, scale: 0.58 });
  shieldBack.position.set(0, 0.8, -0.28);
  shieldBack.rotation.y = Math.PI;
  g.add(shieldBack);

  if (opts?.scale) g.scale.setScalar(opts.scale);
  if (opts?.pick) tagPickable(g, opts.pick);
  return g;
}

/* -------------------------------------------------------------------------- */
/* 10. Real Metallic Padlock                                                  */
/* -------------------------------------------------------------------------- */

export function createPadlock(opts?: {
  locked?: boolean;
  color?: number;
  scale?: number;
  pick?: PickEvent;
}): THREE.Group {
  const g = new THREE.Group();
  const locked = opts?.locked ?? true;

  const body = new THREE.Mesh(
    new THREE.BoxGeometry(0.76, 0.62, 0.3),
    stdMat(opts?.color ?? 0xeab308, 0.32, 0.72)
  );
  body.position.y = 0.31;
  g.add(body);

  // Keyhole plate
  const kh = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.04, 14), stdMat(0x0f172a, 0.6, 0.1));
  kh.rotation.x = Math.PI / 2;
  kh.position.set(0, 0.34, 0.155);
  const slot = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.18, 0.04), stdMat(0x0f172a, 0.6, 0.1));
  slot.position.set(0, 0.24, 0.155);
  g.add(kh, slot);

  // Curved steel shackle
  const shackle = new THREE.Mesh(
    new THREE.TorusGeometry(0.24, 0.06, 12, 24, Math.PI),
    stdMat(0xcbd5e1, 0.22, 0.88)
  );
  shackle.position.set(locked ? 0 : 0.16, locked ? 0.6 : 0.76, 0);
  if (!locked) shackle.rotation.z = -0.35;
  g.add(shackle);

  if (opts?.scale) g.scale.setScalar(opts.scale);
  if (opts?.pick) tagPickable(g, opts.pick);
  return g;
}

/* -------------------------------------------------------------------------- */
/* 11. Real Metallic Key (Public / Private / Symmetric)                       */
/* -------------------------------------------------------------------------- */

export function createPhysicalKey(opts?: { color?: number; scale?: number }): THREE.Group {
  const g = new THREE.Group();
  const mat = stdMat(opts?.color ?? 0xf59e0b, 0.22, 0.85);
  const bow = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.055, 10, 20), mat);
  bow.position.x = -0.32;
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.62, 10), mat);
  shaft.rotation.z = Math.PI / 2;
  shaft.position.x = 0.14;
  const tooth1 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.16, 0.04), mat);
  tooth1.position.set(0.26, -0.09, 0);
  const tooth2 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.12, 0.04), mat);
  tooth2.position.set(0.39, -0.07, 0);
  g.add(bow, shaft, tooth1, tooth2);
  if (opts?.scale) g.scale.setScalar(opts.scale);
  return g;
}

/* -------------------------------------------------------------------------- */
/* 12. Real Glass Lab Flask (Diffie-Hellman Color Mixing)                     */
/* -------------------------------------------------------------------------- */

export function createLabFlask(opts?: { liquidColor?: number; fill?: number; scale?: number }): THREE.Group {
  const g = new THREE.Group();
  const fill = opts?.fill ?? 0.62;
  const lCol = opts?.liquidColor ?? 0xeab308;

  // Liquid volume inside
  const lh = 0.72 * fill;
  const liq = new THREE.Mesh(
    new THREE.CylinderGeometry(0.54, 0.54, lh, 24),
    stdMat(lCol, 0.25, 0.08, lCol, 0.24, 0.92)
  );
  liq.position.y = 0.06 + lh / 2;
  g.add(liq);

  // Outer clear glass beaker
  const glass = new THREE.Mesh(
    new THREE.CylinderGeometry(0.6, 0.6, 0.96, 26),
    stdMat(0xe2e8f0, 0.12, 0.2, 0x000000, 0, 0.24)
  );
  glass.position.y = 0.5;
  g.add(glass);

  // Rim ring
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.045, 10, 28), stdMat(0xcbd5e1, 0.22, 0.65));
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.98;
  g.add(rim);

  if (opts?.scale) g.scale.setScalar(opts.scale);
  return g;
}

/* -------------------------------------------------------------------------- */
/* 13. Real Silicon CPU Chip Package                                          */
/* -------------------------------------------------------------------------- */

export function createCpuChip(opts?: { accent?: number; scale?: number; pick?: PickEvent }): THREE.Group {
  const g = new THREE.Group();
  const pcb = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.12, 1.5), stdMat(0x065f46, 0.5, 0.15));
  pcb.position.y = 0.1;
  g.add(pcb);

  const ihs = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.12, 1.06), stdMat(0x94a3b8, 0.24, 0.85));
  ihs.position.y = 0.2;
  g.add(ihs);

  const coreBar = new THREE.Mesh(
    new THREE.BoxGeometry(0.62, 0.03, 0.62),
    stdMat(opts?.accent ?? 0x2563eb, 0.3, 0.3, opts?.accent ?? 0x2563eb, 0.32)
  );
  coreBar.position.y = 0.27;
  g.add(coreBar);

  // Perimeter gold pins
  const pinMat = stdMat(0xf59e0b, 0.25, 0.88);
  for (let i = -3; i <= 3; i++) {
    const off = i * 0.19;
    [[-0.79, off], [0.79, off], [off, -0.79], [off, 0.79]].forEach(([px, pz]) => {
      const pin = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.04, 0.06), pinMat);
      pin.position.set(px, 0.08, pz);
      g.add(pin);
    });
  }

  if (opts?.scale) g.scale.setScalar(opts.scale);
  if (opts?.pick) tagPickable(g, opts.pick);
  return g;
}

/* -------------------------------------------------------------------------- */
/* 14. Real DIMM RAM Memory Stick                                             */
/* -------------------------------------------------------------------------- */

export function createRamModule(opts?: { highlightIdx?: number; scale?: number; pick?: PickEvent }): THREE.Group {
  const g = new THREE.Group();
  const pcb = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.88, 0.12), stdMat(0x166534, 0.52, 0.12));
  pcb.position.y = 0.56;
  g.add(pcb);

  // Gold bottom contact pins
  const contacts = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.14, 0.14), stdMat(0xeab308, 0.25, 0.88));
  contacts.position.y = 0.12;
  g.add(contacts);

  // 8 DRAM chips along module
  for (let i = 0; i < 8; i++) {
    const isHit = opts?.highlightIdx === i;
    const chip = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.44, 0.16),
      stdMat(isHit ? 0xdc2626 : 0x0f172a, 0.42, 0.2, isHit ? 0xef4444 : 0x000000, isHit ? 0.5 : 0)
    );
    chip.position.set(-1.4 + i * 0.4, 0.58, 0);
    chip.name = `chip-${i}`;
    g.add(chip);
  }

  if (opts?.scale) g.scale.setScalar(opts.scale);
  if (opts?.pick) tagPickable(g, opts.pick);
  return g;
}

/* -------------------------------------------------------------------------- */
/* 15. Real Open 3.5" Hard Disk Drive (NTFS Platter + Actuator Arm)           */
/* -------------------------------------------------------------------------- */

export function createHardDrive(opts?: {
  showAds?: boolean;
  scale?: number;
  pick?: PickEvent;
}): { group: THREE.Group; platter: THREE.Group; arm: THREE.Group } {
  const g = new THREE.Group();

  // Aluminum chassis tray
  const tray = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.34, 2.5), stdMat(0x475569, 0.36, 0.65));
  tray.position.y = 0.17;
  g.add(tray);

  const cavity = new THREE.Mesh(new THREE.BoxGeometry(2.86, 0.12, 2.18), stdMat(0x0f172a, 0.72, 0.2));
  cavity.position.y = 0.33;
  g.add(cavity);

  // Rotating platter with NTFS sectors
  const platter = new THREE.Group();
  platter.position.set(-0.35, 0.44, 0);

  const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.98, 0.98, 0.06, 42), stdMat(0xcbd5e1, 0.18, 0.9));
  platter.add(disc);

  // Colored concentric NTFS zone rings
  const zones = [
    { r: 0.92, col: 0x0f766e }, // Boot sector outer
    { r: 0.72, col: 0x2563eb }, // MFT
    { r: 0.54, col: 0x475569 }, // System Files
    { r: 0.36, col: 0x059669 }, // File Area
  ];
  zones.forEach((z, idx) => {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(z.r, 0.036, 8, 40),
      stdMat(z.col, 0.35, 0.35, z.col, idx === 1 ? 0.25 : 0.1)
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.035;
    platter.add(ring);
  });

  const spindle = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.12, 20), stdMat(0x64748b, 0.25, 0.85));
  spindle.position.y = 0.04;
  platter.add(spindle);
  g.add(platter);

  // Pivoted Actuator Arm
  const arm = new THREE.Group();
  arm.position.set(1.05, 0.52, 0.65);
  const pivot = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.18, 18), stdMat(0x94a3b8, 0.25, 0.85));
  const beam = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.05, 0.12), stdMat(0xe2e8f0, 0.22, 0.82));
  beam.position.set(-0.56, 0.04, 0);
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 0.1), stdMat(0xf59e0b, 0.3, 0.7));
  head.position.set(-1.12, 0.02, 0);
  arm.add(pivot, beam, head);
  arm.rotation.y = 0.42;
  g.add(arm);

  // Optional hidden ADS stream branching from file area
  if (opts?.showAds) {
    const adsCapsule = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.16, 0.72, 8, 14),
      stdMat(0xef4444, 0.32, 0.2, 0x991b1b, 0.42)
    );
    adsCapsule.rotation.z = Math.PI / 2;
    adsCapsule.position.set(0.1, 0.46, 1.65);
    g.add(adsCapsule);
  }

  if (opts?.scale) g.scale.setScalar(opts.scale);
  if (opts?.pick) tagPickable(g, opts.pick);
  return { group: g, platter, arm };
}

/* -------------------------------------------------------------------------- */
/* 16. Real Corrugated Docker Shipping Container                              */
/* -------------------------------------------------------------------------- */

export function createShippingContainer(opts?: { color?: number; scale?: number }): THREE.Group {
  const g = new THREE.Group();
  const col = opts?.color ?? 0x0284c7;
  const box = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.76, 0.86), stdMat(col, 0.46, 0.28));
  box.position.y = 0.38;
  g.add(box);

  // Corrugated vertical steel ribs
  for (let i = -3; i <= 3; i++) {
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.7, 0.9), stdMat(col, 0.38, 0.35));
    rib.position.set(i * 0.2, 0.38, 0);
    g.add(rib);
  }
  if (opts?.scale) g.scale.setScalar(opts.scale);
  return g;
}

/* -------------------------------------------------------------------------- */
/* 17. Real Sculpted 3D Cloud Canopy                                          */
/* -------------------------------------------------------------------------- */

export function createCloudCanopy(opts?: { color?: number; scale?: number }): THREE.Group {
  const g = new THREE.Group();
  const mat = stdMat(opts?.color ?? 0xe2e8f0, 0.72, 0.05, 0x38bdf8, 0.08);
  const puffs: [number, number, number, number][] = [
    [0, 0.32, 0, 0.56],
    [-0.52, 0.14, 0, 0.42],
    [0.52, 0.14, 0, 0.42],
    [-0.25, 0.2, 0.28, 0.36],
    [0.25, 0.2, -0.25, 0.36],
  ];
  puffs.forEach(([x, y, z, r]) => {
    const s = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 14), mat);
    s.position.set(x, y, z);
    g.add(s);
  });
  if (opts?.scale) g.scale.setScalar(opts.scale);
  return g;
}

/* -------------------------------------------------------------------------- */
/* 18. Real IoT Sensor / Smart Camera Mast                                    */
/* -------------------------------------------------------------------------- */

export function createIotSensor(opts?: { scale?: number }): THREE.Group {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 0.08, 16), stdMat(0x334155, 0.45, 0.4));
  base.position.y = 0.04;
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.72, 10), stdMat(0x64748b, 0.35, 0.6));
  mast.position.y = 0.4;
  const camBody = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.42, 16), stdMat(0xf1f5f9, 0.35, 0.25));
  camBody.rotation.z = Math.PI / 2;
  camBody.position.set(0.08, 0.78, 0);
  const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.06, 16), stdMat(0x0ea5e9, 0.15, 0.4, 0x0284c7, 0.4));
  lens.rotation.z = Math.PI / 2;
  lens.position.set(0.31, 0.78, 0);
  const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.02, 0.32, 8), stdMat(0x1e293b, 0.5, 0.3));
  ant.position.set(-0.08, 1.02, 0);
  g.add(base, mast, camBody, lens, ant);
  if (opts?.scale) g.scale.setScalar(opts.scale);
  return g;
}

/* -------------------------------------------------------------------------- */
/* 19. Real Biometric Security Gate / Archway                                 */
/* -------------------------------------------------------------------------- */

export function createSecurityGate(opts?: {
  color?: number;
  statusColor?: number;
  scale?: number;
  pick?: PickEvent;
}): THREE.Group {
  const g = new THREE.Group();
  const frameCol = opts?.color ?? 0x334155;
  const sCol = opts?.statusColor ?? 0x22c55e;

  [-0.78, 0.78].forEach((x) => {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.95, 0.38), stdMat(frameCol, 0.38, 0.55));
    pillar.position.set(x, 0.98, 0);
    g.add(pillar);
  });

  const arch = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.24, 0.42), stdMat(frameCol, 0.38, 0.55));
  arch.position.set(0, 2.02, 0);
  g.add(arch);

  const ledBar = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.08, 0.06), stdMat(sCol, 0.2, 0.2, sCol, 0.85));
  ledBar.position.set(0, 2.02, 0.22);
  g.add(ledBar);

  // Glass flap doors
  [-0.36, 0.36].forEach((x) => {
    const flap = new THREE.Mesh(new THREE.BoxGeometry(0.58, 1.0, 0.04), stdMat(sCol, 0.15, 0.1, sCol, 0.12, 0.26));
    flap.position.set(x, 0.65, 0);
    g.add(flap);
  });

  if (opts?.scale) g.scale.setScalar(opts.scale);
  if (opts?.pick) tagPickable(g, opts.pick);
  return g;
}

/* -------------------------------------------------------------------------- */
/* 20. Real Copper/Steel Faraday Wire Cage                                    */
/* -------------------------------------------------------------------------- */

export function createFaradayCage(w = 1.9, h = 2.6, d = 1.7): THREE.Group {
  const g = new THREE.Group();
  const geo = new THREE.BoxGeometry(w, h, d);
  const edges = new THREE.EdgesGeometry(geo);
  const line = new THREE.LineSegments(edges, new THREE.LineBasicMaterial({ color: 0xf59e0b }));
  line.position.y = h / 2;
  g.add(line);

  const meshOverlay = new THREE.Mesh(
    geo,
    new THREE.MeshBasicMaterial({ color: 0xd97706, wireframe: true, transparent: true, opacity: 0.32 })
  );
  meshOverlay.position.y = h / 2;
  g.add(meshOverlay);
  return g;
}

/* -------------------------------------------------------------------------- */
/* 21. Real Data Packet Envelope / Capsule                                    */
/* -------------------------------------------------------------------------- */

export function createPacketEnvelope(opts?: {
  color?: number;
  encrypted?: boolean;
  scale?: number;
}): THREE.Group {
  const g = new THREE.Group();
  const col = opts?.color ?? 0x38bdf8;
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.26, 0.08), stdMat(col, 0.32, 0.25, col, 0.35));
  g.add(body);
  if (opts?.encrypted) {
    const miniLock = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.12), stdMat(0xfbbf24, 0.25, 0.8));
    miniLock.position.set(0, 0.16, 0.02);
    g.add(miniLock);
  }
  if (opts?.scale) g.scale.setScalar(opts.scale);
  return g;
}

/* -------------------------------------------------------------------------- */
/* 22. Distinct 3D Malware Models                                             */
/* -------------------------------------------------------------------------- */

export function createMalwareModel(type: string): THREE.Group {
  const g = new THREE.Group();
  if (type === 'trojan') {
    // Wooden Trojan crate with glowing red trapdoor
    const crate = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.62, 0.76), stdMat(0xa16207, 0.78, 0.06));
    crate.position.y = 0.31;
    const lid = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.08, 0.8), stdMat(0x78350f, 0.72, 0.06));
    lid.position.set(0, 0.68, -0.06);
    lid.rotation.x = -0.3;
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 12), stdMat(0xef4444, 0.3, 0.1, 0xdc2626, 0.9));
    core.position.y = 0.56;
    g.add(crate, lid, core);
    return g;
  }
  if (type === 'worm') {
    for (let i = 0; i < 5; i++) {
      const seg = new THREE.Mesh(
        new THREE.SphereGeometry(0.18 - i * 0.015, 14, 12),
        stdMat(i === 0 ? 0xdc2626 : 0xf97316, 0.35, 0.15, 0x991b1b, 0.3)
      );
      seg.position.set(i * 0.24 - 0.45, 0.22 + Math.sin(i * 1.1) * 0.06, Math.cos(i * 1.1) * 0.08);
      g.add(seg);
    }
    return g;
  }
  if (type === 'virus') {
    // 3D Document with spiky capsid attached
    const doc = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.72, 0.06), stdMat(0xe2e8f0, 0.7, 0.05));
    doc.position.y = 0.38;
    const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.22, 0), stdMat(0xdc2626, 0.35, 0.2, 0x991b1b, 0.4));
    core.position.set(0.2, 0.45, 0.14);
    g.add(doc, core);
    return g;
  }
  if (type === 'rootkit') {
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 0.18, 12), stdMat(0x581c87, 0.4, 0.5, 0x9333ea, 0.45));
    body.position.y = 0.12;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.38), stdMat(0xa855f7, 0.4, 0.4));
      leg.position.set(Math.cos(a) * 0.5, 0.08, Math.sin(a) * 0.5);
      leg.rotation.y = -a + Math.PI / 2;
      g.add(leg);
    }
    g.add(body);
    return g;
  }
  // Ransomware padlock
  return createPadlock({ locked: true, color: 0xdc2626, scale: 0.95 });
}

/* -------------------------------------------------------------------------- */
/* 23. Small Smartcard & OTP Key Fob Props (Lecture 9)                        */
/* -------------------------------------------------------------------------- */

export function createSmartCard(color = 0x2563eb): THREE.Group {
  const g = new THREE.Group();
  const card = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.46, 0.04), stdMat(color, 0.35, 0.35));
  const chip = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 0.05), stdMat(0xeab308, 0.25, 0.85));
  chip.position.set(-0.18, 0.04, 0);
  g.add(card, chip);
  return g;
}

export function createOtpFob(): THREE.Group {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.28, 0.1), stdMat(0x1e293b, 0.4, 0.3));
  const lcd = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.12, 0.03), stdMat(0x10b981, 0.2, 0.1, 0x059669, 0.5));
  lcd.position.set(0, 0.02, 0.055);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.02, 8, 16), stdMat(0xcbd5e1, 0.2, 0.9));
  ring.position.set(-0.28, 0, 0);
  g.add(body, lcd, ring);
  return g;
}
