"use client";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import type { Content } from "@/content";

/* ------------------------------------------------------------------------------------------
   The journey: one WebGL scene behind the top of the page. Scroll position is mapped to a
   continuous "chapter time" T (0 = hero, 1 = about, 2 = anatomy, …) and the camera moves along it:
     hero      a phone (home screen with the real app icons) with app icons floating around it
     about     the camera dives through the phone screen
     anatomy   the system assembles as a stack of layers; the camera descends step by step
   Rendering stops once the visitor scrolls past the anatomy section.
   ------------------------------------------------------------------------------------------ */

const SECTIONS = ["top", "about", "anatomy", "skills", "projects", "experience", "contact"];
const SP = 0.9; // vertical spacing between anatomy layers
const STACK_Z = -20;
const RING_Z = -45;
const TAN = Math.tan((36 / 2) * (Math.PI / 180));

type State = {
  T: number;
  stepF: number;
  projF: number;
  asp: number;
  mobile: boolean;
  sign: number;
  /** compact = phone layout: the scene lives in its own box at the top of the page and does not follow scroll */
  compact: boolean;
};

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const lerp = THREE.MathUtils.lerp;

function frac(center: number, arr: number[]) {
  if (!arr.length) return 0;
  if (center <= arr[0]) return 0;
  for (let i = 0; i < arr.length - 1; i++) if (center < arr[i + 1]) return i + (center - arr[i]) / (arr[i + 1] - arr[i]);
  return arr.length - 1;
}

/* ---------------- canvas textures ---------------- */

function rr(x: CanvasRenderingContext2D, px: number, py: number, w: number, h: number, r: number) {
  x.beginPath();
  x.moveTo(px + r, py);
  x.arcTo(px + w, py, px + w, py + h, r);
  x.arcTo(px + w, py + h, px, py + h, r);
  x.arcTo(px, py + h, px, py, r);
  x.arcTo(px, py, px + w, py, r);
  x.closePath();
}

function tex(c: HTMLCanvasElement) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

function makeLabel(title: string, sub: string, color: string, w = 512, h = 160) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const x = c.getContext("2d")!;
  rr(x, 6, 6, w - 12, h - 12, 30);
  x.fillStyle = "rgba(24,25,28,0.94)";
  x.fill();
  x.lineWidth = 3;
  x.strokeStyle = color;
  x.globalAlpha = 0.8;
  x.stroke();
  x.globalAlpha = 1;
  x.fillStyle = color;
  x.beginPath();
  x.arc(44, 56, 11, 0, Math.PI * 2);
  x.fill();
  x.fillStyle = "#F2F1EE";
  x.font = "600 52px 'IBM Plex Sans Arabic', system-ui, -apple-system, sans-serif";
  x.textBaseline = "alphabetic";
  x.fillText(title, 72, 74);
  x.fillStyle = "#9A9996";
  x.font = "400 30px ui-monospace, Menlo, monospace";
  x.fillText(sub, 34, 122);
  return tex(c);
}

function makeGlow(rgb: string) {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const x = c.getContext("2d")!;
  const g = x.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, `rgba(${rgb},0.55)`);
  g.addColorStop(0.5, `rgba(${rgb},0.16)`);
  g.addColorStop(1, "rgba(0,0,0,0)");
  x.fillStyle = g;
  x.fillRect(0, 0, 256, 256);
  return tex(c);
}

type App = { label: string; img: HTMLImageElement; light: boolean };

/** Phone home screen with the real app icons. */
function drawHome(x: CanvasRenderingContext2D, w: number, h: number, t: number, apps: App[], tagline: string) {
  const bg = x.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#17233a");
  bg.addColorStop(1, "#080d17");
  x.fillStyle = bg;
  x.fillRect(0, 0, w, h);
  // drifting wallpaper light
  const bx = w * (0.5 + 0.35 * Math.sin(t * 0.4));
  const by = h * (0.35 + 0.2 * Math.cos(t * 0.3));
  const g = x.createRadialGradient(bx, by, 0, bx, by, 420);
  g.addColorStop(0, "rgba(200, 169, 110,0.45)");
  g.addColorStop(1, "rgba(200, 169, 110,0)");
  x.fillStyle = g;
  x.fillRect(0, 0, w, h);

  x.fillStyle = "#ece8df";
  x.font = "600 22px system-ui, sans-serif";
  x.fillText("9:41", 38, 54);
  for (let i = 0; i < 3; i++) {
    x.fillStyle = "rgba(236, 232, 223,0.8)";
    rr(x, w - 110 + i * 24, 38, 16, 16, 5);
    x.fill();
  }

  // widget
  rr(x, 30, 84, w - 60, 140, 34);
  x.fillStyle = "rgba(255,255,255,0.08)";
  x.fill();
  x.strokeStyle = "rgba(255,255,255,0.12)";
  x.lineWidth = 2;
  x.stroke();
  x.fillStyle = "#ffffff";
  x.font = "700 54px system-ui, sans-serif";
  x.fillText("Zuhair", 58, 152);
  x.fillStyle = "#aaa79f";
  x.font = "500 22px ui-monospace, Menlo, monospace";
  x.fillText(tagline, 60, 194);
  // live sparkline in widget
  x.beginPath();
  for (let i = 0; i <= 16; i++) {
    const px = w - 210 + i * 10;
    const py = 160 - Math.sin(i * 0.6 + t * 2) * 16 - i * 1.4;
    if (i === 0) x.moveTo(px, py);
    else x.lineTo(px, py);
  }
  x.strokeStyle = "#9fb6cc";
  x.lineWidth = 4;
  x.lineCap = "round";
  x.stroke();

  // icon grid
  const size = 104;
  const cols = 3;
  const gap = (w - 96 - cols * size) / (cols - 1);
  const active = Math.floor(t / 1.8) % apps.length;
  const k = (t % 1.8) / 1.8;
  apps.forEach((a, i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const cx = 48 + col * (size + gap) + size / 2;
    const cy = 262 + row * 158 + size / 2;
    const on = i === active;
    const s = on ? 1 + 0.08 * Math.sin(k * Math.PI) : 1;
    const sz = size * s;
    x.save();
    if (on) {
      x.shadowColor = "rgba(200, 169, 110,0.9)";
      x.shadowBlur = 28;
    }
    rr(x, cx - sz / 2, cy - sz / 2, sz, sz, 26 * s);
    x.fillStyle = a.light ? "#ffffff" : "#141a26";
    x.fill();
    x.restore();
    x.save();
    rr(x, cx - sz / 2, cy - sz / 2, sz, sz, 26 * s);
    x.clip();
    if (a.img.complete && a.img.naturalWidth) {
      const pad = a.light ? 12 * s : 0;
      x.drawImage(a.img, cx - sz / 2 + pad, cy - sz / 2 + pad, sz - pad * 2, sz - pad * 2);
    }
    x.restore();
    if (on) {
      x.fillStyle = "#b5544f";
      x.beginPath();
      x.arc(cx + sz / 2 - 6, cy - sz / 2 + 6, 15, 0, Math.PI * 2);
      x.fill();
      x.fillStyle = "#fff";
      x.font = "700 18px system-ui, sans-serif";
      x.textAlign = "center";
      x.fillText("1", cx + sz / 2 - 6, cy - sz / 2 + 12);
    }
    x.fillStyle = "rgba(242, 238, 228,0.9)";
    x.font = "500 21px 'IBM Plex Sans Arabic', system-ui, sans-serif";
    x.textAlign = "center";
    x.fillText(a.label, cx, cy + size / 2 + 30);
    x.textAlign = "start";
  });

  x.fillStyle = "rgba(255,255,255,0.55)";
  rr(x, w / 2 - 70, h - 34, 140, 8, 4);
  x.fill();

  // push toast
  const s = t % 6;
  if (s < 3) {
    const kk = s < 0.5 ? s / 0.5 : s > 2.5 ? (3 - s) / 0.5 : 1;
    const e = 1 - Math.pow(1 - kk, 3);
    const y = -90 + e * 150;
    rr(x, 40, y, w - 80, 78, 30);
    x.fillStyle = "rgba(18, 27, 44,0.96)";
    x.fill();
    x.lineWidth = 2;
    x.strokeStyle = "rgba(200, 169, 110,0.9)";
    x.stroke();
    x.fillStyle = "#8fb896";
    x.beginPath();
    x.arc(80, y + 39, 10, 0, Math.PI * 2);
    x.fill();
    x.fillStyle = "#fff";
    x.font = "600 26px system-ui, sans-serif";
    x.fillText("Push received", 108, y + 48);
  }
}

function roundedPlane(w: number, h: number, r: number) {
  const s = new THREE.Shape();
  const x0 = -w / 2, y0 = -h / 2;
  s.moveTo(x0 + r, y0);
  s.lineTo(x0 + w - r, y0);
  s.absarc(x0 + w - r, y0 + r, r, -Math.PI / 2, 0, false);
  s.lineTo(x0 + w, y0 + h - r);
  s.absarc(x0 + w - r, y0 + h - r, r, 0, Math.PI / 2, false);
  s.lineTo(x0 + r, y0 + h);
  s.absarc(x0 + r, y0 + h - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(x0, y0 + r);
  s.absarc(x0 + r, y0 + r, r, Math.PI, Math.PI * 1.5, false);
  const g = new THREE.ShapeGeometry(s, 10);
  const pos = g.attributes.position;
  const uv = g.attributes.uv;
  for (let i = 0; i < pos.count; i++) uv.setXY(i, (pos.getX(i) - x0) / w, (pos.getY(i) - y0) / h);
  return g;
}

/* ---------------- shared ---------------- */

function Studio() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = env;
    return () => {
      scene.environment = null;
      env.dispose();
      pmrem.dispose();
    };
  }, [gl, scene]);
  return null;
}

/** Reads the page layout and turns scroll position into chapter time; moves the camera. */
function Director({ st, compact }: { st: React.MutableRefObject<State>; compact: boolean }) {
  const L = useRef({ starts: [] as number[], steps: [] as number[], projs: [] as number[], max: 1 });
  const { camera, size } = useThree();

  useEffect(() => {
    if (compact) return;
    const measure = () => {
      const sy = window.scrollY;
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const top = (el: Element) => el.getBoundingClientRect().top + sy;
      L.current.max = max;
      L.current.starts = SECTIONS.map((id) => {
        const el = document.getElementById(id);
        return el ? Math.min(top(el), max) : max;
      });
      L.current.starts[0] = 0;
      const mid = (el: Element) => {
        const r = el.getBoundingClientRect();
        return r.top + sy + r.height / 2;
      };
      L.current.steps = Array.from(document.querySelectorAll(".step")).map(mid);
      L.current.projs = Array.from(document.querySelectorAll(".featured .project")).map(mid);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    window.addEventListener("resize", measure);
    document.fonts?.ready.then(measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [compact]);

  useFrame((state, dt) => {
    if (compact) {
      const s0 = st.current;
      s0.T = 0;
      s0.stepF = 0;
      s0.projF = 0;
      s0.asp = size.width / size.height;
      s0.mobile = true;
      s0.compact = true;
      camera.position.set(0, 0, 9.5);
      camera.lookAt(0, 0, -0.5);
      return;
    }
    const y = window.scrollY;
    const { starts, max } = L.current;
    let T = 0;
    for (let i = 0; i < starts.length; i++) {
      const a = starts[i];
      const b = i + 1 < starts.length ? starts[i + 1] : max;
      if (y >= a && (y < b || i === starts.length - 1)) {
        T = i + (b > a ? clamp((y - a) / (b - a)) : 1);
        break;
      }
    }
    const c = y + window.innerHeight / 2;
    const s = st.current;
    // frame-rate independent easing, so slow devices do not lag behind the scroll
    const ease = (r: number) => 1 - Math.exp(-r * Math.min(dt, 0.1));
    s.T = lerp(s.T, T, ease(12));
    s.stepF = lerp(s.stepF, frac(c, L.current.steps), ease(9));
    s.projF = lerp(s.projF, frac(c, L.current.projs), ease(6));
    s.asp = size.width / size.height;
    s.mobile = s.asp < 0.85;

    // camera z along the chapters
    const keys: [number, number][] = [[0, 9.5], [1, -4.5], [2, -12.2], [3, -12.2], [4, -21], [5, -28], [6, -34], [7, -39]];
    const t = s.T;
    let z = keys[keys.length - 1][1];
    for (let i = 0; i < keys.length - 1; i++) {
      const [t0, z0] = keys[i];
      const [t1, z1] = keys[i + 1];
      if (t <= t1) {
        const k = clamp((t - t0) / (t1 - t0));
        const e = i === 0 ? Math.pow(k, 1.35) : k * k * (3 - 2 * k);
        z = lerp(z0, z1, e);
        break;
      }
    }
    const a = smooth(1.7, 2.1, t) * (1 - smooth(2.92, 3.3, t));
    const cy = a * (-s.stepF * SP + 0.2);
    const px = state.pointer.x * (s.mobile ? 0.05 : 0.28);
    const py = state.pointer.y * (s.mobile ? 0.03 : 0.16);
    camera.position.x = lerp(camera.position.x, px, 0.06);
    camera.position.y = lerp(camera.position.y, cy + py, 0.1);
    camera.position.z = z;
    camera.lookAt(camera.position.x * 0.6, camera.position.y, z - 10);
  });
  return null;
}

/* ---------------- chapter 0: the phone, with real app icons floating around it ---------------- */

type Tile = { id: string; pos: [number, number, number]; size: number };
const TILES: Tile[] = [
  { id: "mabiaati", pos: [-2.05, 1.25, -0.7], size: 0.74 },
  { id: "glambox", pos: [1.95, 1.2, -0.3], size: 0.7 },
  { id: "darahim-box", pos: [-2.45, -0.35, 0.35], size: 0.82 },
  { id: "raf", pos: [2.2, -0.45, 0.45], size: 0.82 },
  { id: "rakaz", pos: [-1.55, -1.65, -1.1], size: 0.6 },
  { id: "tap", pos: [1.65, -1.75, -0.9], size: 0.62 },
];

function iconTexture(src: string, light: boolean) {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const x = c.getContext("2d")!;
  const t = tex(c);
  const draw = (img?: HTMLImageElement) => {
    x.clearRect(0, 0, 256, 256);
    rr(x, 0, 0, 256, 256, 58);
    x.fillStyle = light ? "#ffffff" : "#141a26";
    x.fill();
    if (img) {
      x.save();
      rr(x, 0, 0, 256, 256, 58);
      x.clip();
      const pad = light ? 30 : 0;
      x.drawImage(img, pad, pad, 256 - pad * 2, 256 - pad * 2);
      x.restore();
    }
    t.needsUpdate = true;
  };
  draw();
  const img = new Image();
  img.onload = () => draw(img);
  img.src = src;
  return t;
}

function Network({ st, c }: { st: React.MutableRefObject<State>; c: Content }) {
  const root = useRef<THREE.Group>(null);
  const phone = useRef<THREE.Group>(null);
  const tiles = useRef<(THREE.Group | null)[]>([]);
  const lastDraw = useRef(-1);

  const apps = useMemo<App[]>(() => {
    const all = [...c.featured, ...c.other];
    return c.phoneApps.map(([id, label]) => {
      const p = all.find((x) => x.id === id);
      const img = new Image();
      img.src = p?.logo ?? "";
      return { label, img, light: p?.tile === "light" };
    });
  }, [c]);

  const tileTex = useMemo(() => {
    const all = [...c.featured, ...c.other];
    return TILES.map((t) => {
      const p = all.find((x) => x.id === t.id);
      return iconTexture(p?.logo ?? "", p?.tile === "light");
    });
  }, [c]);

  const screen = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 384;
    canvas.height = 800;
    const ctx = canvas.getContext("2d")!;
    ctx.setTransform(0.8, 0, 0, 0.8, 0, 0); // draw in 480x1000 units
    return { canvas, ctx, tex: tex(canvas) };
  }, []);
  const bodyGeo = useMemo(() => new RoundedBoxGeometry(1.08, 2.2, 0.13, 6, 0.16), []);
  const screenGeo = useMemo(() => roundedPlane(0.96, 2.08, 0.12), []);
  const notchGeo = useMemo(() => roundedPlane(0.28, 0.07, 0.035), []);
  const tileBody = useMemo(() => new RoundedBoxGeometry(1, 1, 0.12, 5, 0.22), []);
  const tileFace = useMemo(() => roundedPlane(0.985, 0.985, 0.215), []);
  const tileLight = useMemo(() => {
    const all = [...c.featured, ...c.other];
    return TILES.map((t) => all.find((x) => x.id === t.id)?.tile === "light");
  }, [c]);
  const glowTex = useMemo(() => makeGlow("201,169,120"), []);

  useEffect(
    () => () => {
      screen.tex.dispose();
      glowTex.dispose();
      tileTex.forEach((t) => t.dispose());
    },
    [screen, glowTex, tileTex]
  );

  useFrame((state) => {
    const s = st.current;
    const g = root.current;
    if (!g) return;
    g.visible = s.T < 1.15;
    if (!g.visible) return;
    const t = state.clock.elapsedTime;
    const vw0 = 2 * 9.5 * TAN * s.asp;
    const hx = s.mobile ? 0 : s.sign * vw0 * 0.235;
    const hy = s.compact ? 0 : s.mobile ? 1.62 : 0;
    const hs = s.compact ? Math.min(1, vw0 / 6.2) : s.mobile ? Math.min(0.56, vw0 / 7.4) : Math.min(1, (vw0 * 0.56) / 6.4);
    const k = smooth(0.12, 0.8, s.T);
    g.position.set(lerp(hx, 0, k), lerp(hy, 0, k), 0);
    g.scale.setScalar(lerp(hs, 1, k));
    g.rotation.y = lerp(g.rotation.y, state.pointer.x * 0.3 * (1 - k), 0.05);
    g.rotation.x = lerp(g.rotation.x, -state.pointer.y * 0.15 * (1 - k), 0.05);
    if (phone.current) {
      phone.current.rotation.y = lerp(Math.sin(t * 0.55) * 0.22 - 0.12 * s.sign, 0, k);
      phone.current.rotation.x = lerp(Math.sin(t * 0.4) * 0.05, 0, k);
      phone.current.position.y = lerp(Math.sin(t * 0.8) * 0.07, 0, k);
    }
    if (t - lastDraw.current > 1 / 12) {
      lastDraw.current = t;
      drawHome(screen.ctx, 480, 1000, t, apps, c.positioning);
      screen.tex.needsUpdate = true;
    }
    // icons drift slowly; as the camera dives they spread outward and away
    const spread = 1 + smooth(0.1, 0.7, s.T) * 1.6;
    const enter = smooth(0, 1, Math.min(1, t / 1.6));
    TILES.forEach((tl, i) => {
      const o = tiles.current[i];
      if (!o) return;
      const ph = i * 1.7;
      o.position.set(
        tl.pos[0] * spread * s.sign,
        tl.pos[1] * spread + Math.sin(t * 0.6 + ph) * 0.09,
        tl.pos[2] + Math.cos(t * 0.5 + ph) * 0.06
      );
      o.rotation.set(Math.sin(t * 0.45 + ph) * 0.12 - 0.1, Math.sin(t * 0.35 + ph) * 0.3 - tl.pos[0] * 0.12 * s.sign, Math.sin(t * 0.3 + ph) * 0.05);
      o.scale.setScalar(tl.size * enter);
    });
  });

  return (
    <group ref={root}>
      <sprite position={[0.25, -0.35, -1.2]} scale={[5.2, 5.6, 1]}>
        <spriteMaterial map={glowTex} transparent depthWrite={false} opacity={0.32} blending={THREE.AdditiveBlending} />
      </sprite>
      {TILES.map((tl, i) => (
        <group key={tl.id} ref={(el) => { tiles.current[i] = el; }}>
          <mesh geometry={tileBody}>
            <meshStandardMaterial color={tileLight[i] ? "#ffffff" : "#141a26"} metalness={0.2} roughness={0.22} envMapIntensity={1.15} />
          </mesh>
          <mesh geometry={tileFace} position={[0, 0, 0.062]}>
            <meshBasicMaterial map={tileTex[i]} toneMapped={false} transparent />
          </mesh>
        </group>
      ))}
      <group ref={phone} scale={1.22}>
        <mesh geometry={bodyGeo}>
          <meshStandardMaterial color="#111826" metalness={0.85} roughness={0.26} envMapIntensity={1.2} />
        </mesh>
        <mesh geometry={screenGeo} position={[0, 0, 0.0665]}>
          <meshBasicMaterial map={screen.tex} toneMapped={false} />
        </mesh>
        <mesh geometry={notchGeo} position={[0, 0.96, 0.068]}>
          <meshBasicMaterial color="#05080f" />
        </mesh>
      </group>
    </group>
  );
}

/* ---------------- chapter 2: the stack of layers ---------------- */

const SLAB_IDLE = new THREE.Color("#1D1E22");
const SLAB_ON = new THREE.Color("#C9A978");
const LAYER_COLORS = ["#C9A978", "#8E8D8A", "#C9A978", "#8E8D8A", "#C9A978", "#8E8D8A", "#C9A978"];

function Stack({ st, c }: { st: React.MutableRefObject<State>; c: Content }) {
  const root = useRef<THREE.Group>(null);
  const slabs = useRef<(THREE.Group | null)[]>([]);
  const mats = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
  const edgeMats = useRef<(THREE.LineBasicMaterial | null)[]>([]);
  const labelMats = useRef<(THREE.SpriteMaterial | null)[]>([]);
  const packet = useRef<THREE.Group>(null);
  const beam = useRef<THREE.Mesh>(null);

  const slabGeo = useMemo(() => new RoundedBoxGeometry(2.3, 0.07, 1.5, 3, 0.03), []);
  const edges = useMemo(() => new THREE.EdgesGeometry(new THREE.BoxGeometry(2.3, 0.07, 1.5)), []);
  const labels = useMemo(
    () => c.anatomy.map((a, i) => makeLabel(`${String(i + 1).padStart(2, "0")}  ${a.label}`, a.tags.slice(0, 2).join(" · "), LAYER_COLORS[i % LAYER_COLORS.length])),
    [c]
  );
  const glow = useMemo(() => makeGlow("168,134,90"), []);
  useEffect(() => () => { labels.forEach((l) => l.dispose()); glow.dispose(); }, [labels, glow]);

  useFrame((state) => {
    const s = st.current;
    const g = root.current;
    if (!g) return;
    g.visible = s.T > 1.25 && s.T < 3.02;
    if (!g.visible) return;
    const t = state.clock.elapsedTime;
    const d = 12.2 + STACK_Z; // distance camera→stack (negative z offset)
    const vwS = 2 * Math.abs(d) * TAN * s.asp;
    g.position.set(s.mobile ? 0 : s.sign * Math.min(1.7, vwS * 0.2), 0, STACK_Z);
    g.scale.setScalar(s.mobile ? 0.72 : 1);
    c.anatomy.forEach((_, i) => {
      const sl = slabs.current[i];
      if (!sl) return;
      const inK = smooth(1.35 + i * 0.06, 1.95 + i * 0.06, s.T);
      const outK = smooth(2.7 + i * 0.02, 2.93 + i * 0.02, s.T);
      const act = Math.max(0, 1 - Math.abs(i - s.stepF));
      sl.position.set((1 - inK) * 4 * s.sign + outK * 6 * s.sign, -i * SP + act * 0.14, 0);
      sl.rotation.set(0.5, -0.55 * s.sign + Math.sin(t * 0.4 + i) * 0.03, 0);
      const m = mats.current[i];
      if (m) m.color.copy(SLAB_IDLE).lerp(SLAB_ON, act * 0.92);
      const e = edgeMats.current[i];
      if (e) e.opacity = 0.25 + act * 0.75;
      const l = labelMats.current[i];
      if (l) l.opacity = (0.25 + act * 0.75) * inK * (1 - outK);
    });
    if (packet.current) {
      packet.current.position.set(0, -s.stepF * SP + 0.42 + Math.sin(t * 3) * 0.03, 0.25);
      packet.current.visible = s.T > 1.8 && s.T < 2.68;
    }
    if (beam.current) {
      beam.current.visible = s.T < 2.7;
    }
  });

  return (
    <group ref={root}>
      <mesh ref={beam} position={[0, -((c.anatomy.length - 1) * SP) / 2, 0]}>
        <cylinderGeometry args={[0.008, 0.008, (c.anatomy.length - 1) * SP + 1.2, 6]} />
        <meshBasicMaterial color="#C9A978" transparent opacity={0.3} />
      </mesh>
      {c.anatomy.map((a, i) => {
        const col = LAYER_COLORS[i % LAYER_COLORS.length];
        return (
          <group key={a.label} ref={(el) => { slabs.current[i] = el; }}>
            <mesh geometry={slabGeo}>
              <meshStandardMaterial ref={(m) => { mats.current[i] = m; }} color="#F4F3EF" metalness={0.05} roughness={0.45} transparent opacity={0.96} />
            </mesh>
            <lineSegments geometry={edges}>
              <lineBasicMaterial ref={(m) => { edgeMats.current[i] = m; }} color={col} transparent opacity={0.5} />
            </lineSegments>
            <sprite position={[0, 0.34, 0.2]} scale={[1.25, 0.39, 1]}>
              <spriteMaterial ref={(m) => { labelMats.current[i] = m; }} map={labels[i]} transparent depthWrite={false} />
            </sprite>
          </group>
        );
      })}
      <group ref={packet}>
        <mesh>
          <sphereGeometry args={[0.06, 16, 16]} />
          <meshBasicMaterial color="#A8865A" />
        </mesh>
        <sprite scale={[0.7, 0.7, 1]}>
          <spriteMaterial map={glow} transparent depthWrite={false} />
        </sprite>
      </group>
    </group>
  );
}

/** Watches frame time; if the device can't hold ~45 fps, drops the render resolution once. */
function Perf({ onSlow }: { onSlow: () => void }) {
  const acc = useRef({ t: 0, n: 0, done: false });
  useFrame((_, dt) => {
    const a = acc.current;
    if (a.done || dt > 0.5) return; // ignore tab switches
    a.t += dt;
    a.n += 1;
    if (a.n === 90) {
      if (a.t / a.n > 1 / 45) { a.done = true; onSlow(); }
      a.t = 0;
      a.n = 0;
    }
  });
  return null;
}

/* ---------------- the canvas ---------------- */

export default function Journey({ c, dir }: { c: Content; dir: "ltr" | "rtl" }) {
  const [on, setOn] = useState(false);
  const [ready, setReady] = useState(false);
  const [active, setActive] = useState(true);
  const [compact, setCompact] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const [dpr, setDpr] = useState(() => (typeof window === "undefined" ? 1 : Math.min(1.25, window.devicePixelRatio || 1)));
  const st = useRef<State>({ T: 0, stepF: 0, projF: 0, asp: 1.6, mobile: false, sign: dir === "rtl" ? -1 : 1, compact: false });

  useEffect(() => {
    setOn(document.documentElement.getAttribute("data-scene") === "on");
    const mq = window.matchMedia("(max-width: 760px)");
    const sync = () => setCompact(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  // Full layout: nothing is drawn after the anatomy section, so stop rendering there.
  useEffect(() => {
    if (!on || compact) return;
    let end = Infinity;
    const measure = () => {
      const el = document.getElementById("skills");
      end = el ? el.getBoundingClientRect().top + window.scrollY + 150 : Infinity;
      check();
    };
    const check = () => setActive(window.scrollY < end);
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    measure();
    window.addEventListener("scroll", check, { passive: true });
    return () => {
      ro.disconnect();
      window.removeEventListener("scroll", check);
    };
  }, [on, compact]);

  // Phone layout: the scene sits in the hero and renders only while it is on screen.
  useEffect(() => {
    if (!on || !compact || !box.current) return;
    const io = new IntersectionObserver(([e]) => setActive(e.isIntersecting), { rootMargin: "80px 0px" });
    io.observe(box.current);
    return () => io.disconnect();
  }, [on, compact]);

  if (!on) return null;
  return (
    <div ref={box} className={`journey ${compact ? "journey-compact" : ""} ${ready ? "journey-ready" : ""} ${active ? "" : "journey-idle"}`} aria-hidden="true">
      <Canvas
        key={compact ? "compact" : "full"}
        frameloop={active ? "always" : "never"}
        dpr={dpr}
        camera={{ position: [0, 0, 9.5], fov: 36, near: 0.1, far: 80 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        eventSource={typeof document !== "undefined" ? document.body : undefined}
        eventPrefix="client"
        onCreated={() => setReady(true)}
      >
        <Director st={st} compact={compact} />
        <Perf onSlow={() => setDpr(1)} />
        <Studio />
        <ambientLight intensity={0.4} />
        <directionalLight position={[3, 4, 5]} intensity={2.2} color="#f2e6cf" />
        <directionalLight position={[-4, -1, 3]} intensity={1.2} color="#9fb6cc" />
        <Network st={st} c={c} />
        {!compact && <Stack st={st} c={c} />}
      </Canvas>
    </div>
  );
}
