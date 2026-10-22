import * as THREE from 'three';
import { ROOM } from '@/lib/threeLib/room';
import { makeBuilders } from '../builders';
import { makeCanvas } from '../canvas';
import { mat, type Materials } from '../materials';

/**
 * Feature wall on the RIGHT wall of the dining room, inspired by the reference photo:
 * walnut slat fins, cream plaster bays, framed art, quote boards, wall sconces,
 * a lit wood wainscot and a centre wall logo.
 *
 * Change the numbers in CONFIG to move it or resize the bays.
 */

// ---------- CONFIG ----------
const Z_START = -4.6; // start of the feature wall (the restroom occupies z < -5.2)
const Z_END = 6.8; // end of the feature wall (toward the entrance)
const FIN_W = 0.4; // width of each slatted fin
const WALL_TOP = 3.3; // top of the panelling
const WAINSCOT_H = 1.0; // height of the lower wood panelling
const FRAME_Y = 1.95; // vertical centre of the frames

type BayKind = 'art1' | 'quote1' | 'logo' | 'art2' | 'quote2';
const BAYS: { w: number; kind: BayKind }[] = [
  { w: 1.6, kind: 'art1' },
  { w: 1.6, kind: 'quote1' },
  { w: 2.6, kind: 'logo' },
  { w: 1.6, kind: 'art2' },
  { w: 1.6, kind: 'quote2' },
];

// ---------- canvas art ----------
const SCRIPT = '"Segoe Script", "Brush Script MT", "Lucida Handwriting", cursive';
const SERIF = '"Playfair Display", Georgia, "Times New Roman", serif';

function basicMap(canvas: HTMLCanvasElement, transparent = false, tint = 0xffffff) {
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return new THREE.MeshBasicMaterial({ map: t, transparent, color: tint });
}

/** Dark wood table with bowls / produce, painted procedurally. */
function makeArt(kind: 'spices' | 'veg') {
  const W = 512;
  const H = 760;
  const { canvas, ctx } = makeCanvas(W, H);
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#2b1a10');
  bg.addColorStop(1, '#140c07');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);
  // wood planks
  for (let i = 0; i < 14; i++) {
    ctx.fillStyle = `rgba(0,0,0,${0.12 + Math.random() * 0.15})`;
    ctx.fillRect(0, i * (H / 14), W, 2);
  }

  const dot = (x: number, y: number, r: number, c: string) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  };

  const bowl = (x: number, y: number, r: number, cols: string[]) => {
    dot(x, y, r + 8, '#1b1109');
    dot(x, y, r + 3, '#6b4a2b');
    dot(x, y, r, '#2a190c');
    for (let i = 0; i < r * 3; i++) {
      const a = Math.random() * Math.PI * 2;
      const d = Math.sqrt(Math.random()) * (r - 4);
      dot(x + Math.cos(a) * d, y + Math.sin(a) * d, 2 + Math.random() * 3, cols[(Math.random() * cols.length) | 0]);
    }
  };

  const leaf = (x: number, y: number, s: number, rot: number) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.fillStyle = '#4a7a3a';
    ctx.beginPath();
    ctx.ellipse(0, 0, s, s * 0.45, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  if (kind === 'spices') {
    bowl(150, 200, 70, ['#d6401c', '#e8742a', '#a3200f']);
    bowl(360, 150, 50, ['#e5a02a', '#c47a14']);
    bowl(130, 420, 75, ['#b3180f', '#d6401c', '#7d0f08']);
    bowl(340, 360, 55, ['#d9a527', '#e8c15a']);
    bowl(300, 560, 100, ['#2a1b12', '#4a3322', '#6a4a30']);
    bowl(120, 640, 55, ['#d89a2b', '#b87818']);
    for (let i = 0; i < 12; i++) leaf(60 + Math.random() * 380, 60 + Math.random() * 640, 22 + Math.random() * 14, Math.random() * 6);
  } else {
    // tomatoes, garlic, lemon, olive-oil bottle
    for (const [x, y, r] of [
      [120, 230, 46],
      [210, 190, 50],
      [160, 320, 42],
    ]) {
      dot(x, y, r, '#c4271a');
      dot(x - r * 0.3, y - r * 0.3, r * 0.22, 'rgba(255,255,255,0.35)');
      dot(x, y - r * 0.85, 8, '#3f7a2f');
    }
    ctx.fillStyle = '#d6a82a';
    ctx.fillRect(320, 150, 70, 170);
    dot(355, 150, 35, '#e0b838');
    dot(430, 390, 40, '#d9c23a');
    for (const [x, y] of [
      [260, 470],
      [350, 520],
    ]) {
      dot(x, y, 46, '#efe6d2');
      dot(x, y - 40, 10, '#cdbb98');
    }
    for (let i = 0; i < 18; i++) leaf(60 + Math.random() * 380, 380 + Math.random() * 340, 22 + Math.random() * 14, Math.random() * 6);
    ctx.strokeStyle = '#6a4a2b';
    ctx.lineWidth = 16;
    ctx.beginPath();
    ctx.moveTo(300, 700);
    ctx.lineTo(430, 600);
    ctx.stroke();
    dot(250, 720, 32, '#8a5a30');
  }
  // vignette
  const vg = ctx.createRadialGradient(W / 2, H / 2, 160, W / 2, H / 2, 520);
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(1, 'rgba(0,0,0,0.55)');
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, W, H);
  return canvas;
}

/** Black quote board with gold script lettering. */
function makeQuote(lines: string[]) {
  const W = 512;
  const H = 760;
  const { canvas, ctx } = makeCanvas(W, H);
  ctx.fillStyle = '#17140f';
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = '#e9c987';
  ctx.fillStyle = '#e9c987';
  ctx.textAlign = 'center';
  ctx.lineWidth = 2;

  // small chef hat
  ctx.beginPath();
  ctx.arc(W / 2 - 18, 150, 22, Math.PI, 0);
  ctx.arc(W / 2 + 18, 150, 22, Math.PI, 0);
  ctx.arc(W / 2, 134, 26, Math.PI, 0);
  ctx.stroke();
  ctx.strokeRect(W / 2 - 30, 150, 60, 36);
  ctx.beginPath();
  ctx.moveTo(90, 170);
  ctx.lineTo(180, 170);
  ctx.moveTo(W - 180, 170);
  ctx.lineTo(W - 90, 170);
  ctx.stroke();

  ctx.font = `italic 500 70px ${SCRIPT}`;
  lines.forEach((l, i) => ctx.fillText(l, W / 2, 330 + i * 110));

  ctx.beginPath();
  ctx.moveTo(90, 640);
  ctx.lineTo(210, 640);
  ctx.moveTo(W - 210, 640);
  ctx.lineTo(W - 90, 640);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(W / 2, 626);
  ctx.lineTo(W / 2 + 10, 640);
  ctx.lineTo(W / 2, 654);
  ctx.lineTo(W / 2 - 10, 640);
  ctx.closePath();
  ctx.fill();
  return canvas;
}

/** Centre wall logo: chef hat, crossed cutlery and slogan, in dark walnut. */
function makeLogo() {
  const W = 1024;
  const H = 600;
  const { canvas, ctx } = makeCanvas(W, H);
  ctx.clearRect(0, 0, W, H);
  ctx.strokeStyle = '#4a2c18';
  ctx.fillStyle = '#4a2c18';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // chef hat
  ctx.beginPath();
  ctx.arc(452, 120, 50, Math.PI * 0.9, Math.PI * 1.9);
  ctx.arc(512, 85, 62, Math.PI, 0);
  ctx.arc(572, 120, 50, Math.PI * 1.1, Math.PI * 0.1);
  ctx.stroke();
  ctx.strokeRect(462, 150, 100, 52);

  // crossed knife and fork
  ctx.lineWidth = 16;
  ctx.beginPath();
  ctx.moveTo(430, 215);
  ctx.lineTo(590, 360);
  ctx.moveTo(594, 215);
  ctx.lineTo(434, 360);
  ctx.stroke();

  // laurels
  ctx.lineWidth = 5;
  for (const dir of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.ellipse(512 + dir * (170 - i * 10), 250 + i * 22, 22, 9, dir * (0.9 - i * 0.12), 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  ctx.font = `600 66px ${SERIF}`;
  ctx.textAlign = 'center';
  ctx.fillText('Good Food', 512, 450);
  ctx.fillText('Brings People Together', 512, 525);
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(380, 570);
  ctx.lineTo(480, 570);
  ctx.moveTo(544, 570);
  ctx.lineTo(644, 570);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(512, 560);
  ctx.lineTo(522, 570);
  ctx.lineTo(512, 580);
  ctx.lineTo(502, 570);
  ctx.closePath();
  ctx.fill();
  return canvas;
}

function makeGlow() {
  const { canvas, ctx } = makeCanvas(128, 256);
  const g = ctx.createRadialGradient(64, 128, 4, 64, 128, 128);
  g.addColorStop(0, 'rgba(255,190,100,0.55)');
  g.addColorStop(0.5, 'rgba(255,160,70,0.18)');
  g.addColorStop(1, 'rgba(255,140,50,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 256);
  return canvas;
}

// ---------- builder ----------
export function buildFeatureWall(root: THREE.Object3D, _M: Materials) {
  const L = Z_END - Z_START;

  // Local frame: +x runs along the wall, +z points out into the room.
  // Rotated so local +z faces world -x (the dining room).
  const g = new THREE.Group();
  g.position.set(ROOM.maxX - 0.05, 0, (Z_START + Z_END) / 2);
  g.rotation.y = -Math.PI / 2;
  root.add(g);

  const { box } = makeBuilders(g);

  const cream = mat(0xe3c590, { roughness: 0.9, emissive: 0x3a2a12, emissiveIntensity: 0.55 });
  const walnut = mat(0x5a3720, { roughness: 0.5, metalness: 0.05 });
  const walnutDark = mat(0x3a2314, { roughness: 0.6 });
  const black = mat(0x0e0d0c, { roughness: 0.5, metalness: 0.4 });
  const led = new THREE.MeshBasicMaterial({ color: 0xffb457 });

  // ----- layout -----
  const slats = [-0.16, -0.08, 0, 0.08, 0.16];
  const finXs: number[] = [];
  let cursor = -L / 2;

  const addFin = () => {
    const x = cursor + FIN_W / 2;
    finXs.push(x);
    box(FIN_W, WALL_TOP, 0.04, walnutDark, x, WALL_TOP / 2, 0.02);
    slats.forEach((dx, i) => {
      box(0.065, WALL_TOP, 0.1, i % 2 ? walnut : mat(0x6b4226, { roughness: 0.5 }), x + dx, WALL_TOP / 2, 0.05);
    });
    cursor += FIN_W;
  };

  const addBay = (w: number, kind: BayKind) => {
    const x = cursor + w / 2;

    // cream plaster panel above the wainscot
    const ph = WALL_TOP - WAINSCOT_H;
    box(w, ph, 0.02, cream, x, WAINSCOT_H + ph / 2, 0.01);
    // walnut wainscot (deeper than the existing bottom rail so it clears it)
    box(w, WAINSCOT_H, 0.08, walnut, x, WAINSCOT_H / 2, 0.04);
    // glowing line above the wainscot
    box(w, 0.02, 0.02, led, x, WAINSCOT_H + 0.01, 0.02);

    if (kind === 'logo') {
      const logo = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 1.35), basicMap(makeLogo(), true, 0xe8dcc8));
      logo.position.set(x, 2.1, 0.03);
      g.add(logo);
    } else {
      const fw = 0.95;
      const fh = 1.4;
      box(fw, fh, 0.05, walnut, x, FRAME_Y, 0.045);
      const art =
        kind === 'art1'
          ? makeArt('spices')
          : kind === 'art2'
            ? makeArt('veg')
            : kind === 'quote1'
              ? makeQuote(['Good Food', 'Good Mood'])
              : makeQuote(['Eat', 'Share', 'Be Happy']);
      const pic = new THREE.Mesh(new THREE.PlaneGeometry(fw - 0.09, fh - 0.09), basicMap(art, false, 0xd8d0c0));
      pic.position.set(x, FRAME_Y, 0.073);
      g.add(pic);
    }
    cursor += w;
  };

  addFin();
  BAYS.forEach((b) => {
    addBay(b.w, b.kind);
    addFin();
  });

  // ----- wall sconces on the inner fins -----
  const glowTex = new THREE.CanvasTexture(makeGlow());
  glowTex.colorSpace = THREE.SRGBColorSpace;
  const glowMat = new THREE.MeshBasicMaterial({
    map: glowTex,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  finXs.slice(1, -1).forEach((x) => {
    box(0.1, 0.3, 0.1, black, x, 1.55, 0.15);
    box(0.08, 0.012, 0.012, led, x, 1.71, 0.2); // light slit up
    box(0.08, 0.012, 0.012, led, x, 1.39, 0.2); // light slit down
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 1.9), glowMat);
    glow.position.set(x, 1.55, 0.104);
    g.add(glow);
  });

  // ----- cove light along the top -----
  box(L, 0.03, 0.03, led, 0, WALL_TOP - 0.02, 0.05);

  // ----- soft light so the wall reads warm, cheap: one point light -----
  const light = new THREE.PointLight(0xffb066, 0.6 * Math.PI, 7, 1);
  light.position.set(0, 2.2, 1.0);
  g.add(light);
}