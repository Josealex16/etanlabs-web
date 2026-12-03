/**
 * Recorrido de Etan Labs: scroll → progreso → anillo 3D de paneles, dial, casos, tema y hash.
 * La escena WebGL (Three.js) se carga en diferido desde ./scene, después del primer render.
 */
import { scenes, site } from '../data/site';
import type { ParticleScene } from './scene';

const $ = <T extends HTMLElement = HTMLElement>(s: string) => document.querySelector<T>(s)!;
const root = document.documentElement;
const scroller = $('#scroller');
const ring = $('#ring');
const canvas = $<HTMLCanvasElement>('#gl');
const panels = Array.from(ring.children) as HTMLElement[];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

const COUNT = scenes.length; // 7
const HASH: string[] = scenes.map((s) => s.id);
/* unidades de pantalla: posición de cada escena y fronteras entre ellas */
const TARGET = [0, 1.15, 1.8, 4.05, 4.9, 5.75, 7];
const BOUND = [0.7, 1.6, 3.6, 4.5, 5.3, 6.4];

/* ---------- dial ---------- */
const dial = $('#dial');
const dialLinks = Array.from(dial.querySelectorAll<HTMLAnchorElement>('a'));
const dInd = document.getElementById('dInd')!;
const DCX = +dial.dataset.cx!, DCY = +dial.dataset.cy!, DSTEP = +dial.dataset.step!, DMID = +dial.dataset.mid!;
dialLinks.forEach((a, i) =>
  a.addEventListener('click', (e) => {
    e.preventDefault();
    goTo(i, true);
  }),
);

/* ---------- casos ---------- */
const casos = Array.from(document.querySelectorAll<HTMLElement>('.caso'));
const casoIdx = Array.from(document.querySelectorAll<HTMLElement>('#cIdx span'));
let caseShown = 0;
function showCase(i: number) {
  if (i === caseShown) return;
  caseShown = i;
  casos.forEach((c, k) => c.classList.toggle('on', k === i));
  casoIdx.forEach((s, k) => s.classList.toggle('on', k === i));
}

/* ---------- escena WebGL en diferido ---------- */
const mobile = Math.min(innerWidth, innerHeight) < 600 || innerWidth < 720;
let sc: ParticleScene | null = null;
let theme: 'oscuro' | 'claro' = 'oscuro';

async function bootScene() {
  try {
    const m = await import('./scene');
    sc = await m.createScene(canvas, mobile);
  } catch (err) {
    console.warn('No se pudo cargar la escena', err);
  }
  if (!sc) {
    root.classList.add('nogl');
    return;
  }
  sc.setTheme(theme);
  sc.layout(innerWidth, innerHeight);
  canvas.classList.add('on');
}
requestAnimationFrame(() => {
  const ric = (window as any).requestIdleCallback as undefined | ((cb: () => void, o?: { timeout: number }) => void);
  if (ric) ric(bootScene, { timeout: 1200 });
  else setTimeout(bootScene, 200);
});

/* ---------- tema ---------- */
const themeBtn = $('#theme');
function setTheme(t: 'oscuro' | 'claro') {
  theme = t;
  root.setAttribute('data-theme', t);
  themeBtn.setAttribute('aria-label', t === 'oscuro' ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro');
  document.querySelectorAll<HTMLMetaElement>('meta[name=theme-color]').forEach((m) => (m.content = site.themeColor[t]));
  sc?.setTheme(t);
}
themeBtn.addEventListener('click', () => setTheme(theme === 'oscuro' ? 'claro' : 'oscuro'));

/* ---------- layout ---------- */
let RW = 600;
function layout() {
  RW = ring.clientWidth;
  sc?.layout(innerWidth, innerHeight);
}
addEventListener('resize', layout);

/* ---------- progreso ---------- */
let su = 0;
const ptr = { x: 0, y: 0 };
const sm = (x: number) => {
  x = Math.max(0, Math.min(1, x));
  return x * x * (3 - 2 * x);
};
const readScroll = () => scroller.scrollTop / (scroller.clientHeight || 1);
function sceneRing(u: number) {
  let r = 0;
  for (let k = 0; k < BOUND.length; k++) r += sm((u - (BOUND[k] - 0.2)) / 0.4);
  return r;
}
function goTo(i: number, smooth: boolean) {
  const top = TARGET[i] * scroller.clientHeight;
  if (smooth) scroller.scrollTo({ top, behavior: reduce ? 'auto' : 'smooth' });
  else scroller.scrollTop = top;
  try {
    history.replaceState(null, '', '#' + HASH[i]);
  } catch (e) {
    /* sin history */
  }
}
addEventListener('keydown', (e) => {
  if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
  const t = e.target as HTMLElement | null;
  if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
  const cur = Math.round(sceneRing(readScroll()));
  const n = Math.max(0, Math.min(COUNT - 1, cur + (e.key === 'ArrowRight' ? 1 : -1)));
  if (n !== cur) {
    e.preventDefault();
    goTo(n, true);
  }
});
const hashIdx = () => HASH.indexOf(location.hash.replace('#', ''));
addEventListener('hashchange', () => {
  const i = hashIdx();
  if (i >= 0) goTo(i, true);
});
document.querySelector<HTMLElement>('.logo')?.addEventListener('click', (e) => {
  e.preventDefault();
  goTo(0, true);
});
document.querySelector<HTMLElement>('.skip')?.addEventListener('click', (e) => {
  e.preventDefault();
  ring.focus({ preventScroll: true });
});
/* el foco por teclado lleva la escena al panel enfocado */
ring.addEventListener('focusin', (e) => {
  const i = panels.findIndex((p) => p.contains(e.target as Node));
  if (i >= 0 && Math.round(sceneRing(readScroll())) !== i) goTo(i, true);
});
addEventListener(
  'pointermove',
  (e) => {
    ptr.x = (e.clientX / innerWidth) * 2 - 1;
    ptr.y = (e.clientY / innerHeight) * 2 - 1;
  },
  { passive: true },
);

/* ---------- aplicar escena ---------- */
const scrimEl = $('.scrim');
const waFix = $('#waFix');
let lastR = -1;
function applyPanels(r: number) {
  const R = RW * 0.866, perspective = 1700;
  for (let i = 0; i < panels.length; i++) {
    const p = panels[i], d = i - r, ad = Math.abs(d);
    if (ad >= 1) {
      // fuera de escena: transparente, sin eventos (el texto sigue en el DOM, nunca display:none)
      p.style.opacity = '0';
      p.style.pointerEvents = 'none';
      p.style.transform = 'none';
      p.style.filter = 'none';
      continue;
    }
    if (ad < 0.003) {
      p.style.transform = 'none';
      p.style.filter = 'none';
      p.style.opacity = '1';
      p.style.pointerEvents = 'auto';
      continue;
    }
    const th = d * 60, rad = (th * Math.PI) / 180;
    p.style.transform = `perspective(${perspective}px) translate3d(${(R * Math.sin(rad)).toFixed(1)}px,0,${(R * Math.cos(rad) - R).toFixed(1)}px) rotateY(${th.toFixed(2)}deg)`;
    p.style.opacity = Math.max(0, 1 - sm(ad * 1.15)).toFixed(3);
    p.style.filter = `blur(${(sm(ad) * 9).toFixed(1)}px)`;
    p.style.pointerEvents = ad < 0.4 ? 'auto' : 'none';
  }
}

let clockDt = performance.now();
function frame(now: number) {
  requestAnimationFrame(frame);
  if (document.hidden) {
    clockDt = now;
    return;
  }
  const dt = Math.min(0.05, (now - clockDt) / 1000);
  clockDt = now;
  const tgt = readScroll();
  su += (tgt - su) * (1 - Math.exp(-dt * 6));
  if (Math.abs(tgt - su) < 0.0004) su = tgt;
  const r = sceneRing(su);
  /* casos */
  const cf = Math.max(0, Math.min(0.9999, (su - 1.8) / 1.6)) * 6, ci = Math.floor(cf), fr = cf - ci;
  const phase = ci + (ci < 5 ? sm((fr - 0.78) / 0.22) : 0);
  const cur = Math.round(phase);
  if (r > 1.6 && r < 2.4) showCase(cur);
  if (Math.abs(r - lastR) > 1e-4) {
    applyPanels(r);
    lastR = r;
    const near = Math.round(r);
    dialLinks.forEach((a, i) => {
      a.classList.toggle('on', i === near);
      if (i === near) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
    dInd.setAttribute('transform', `rotate(${((r - DMID) * DSTEP).toFixed(3)} ${DCX} ${DCY})`);
    waFix.classList.toggle('off', r > COUNT - 1.45);
  }
  const wt: number[] = [];
  for (let j = 0; j < COUNT; j++) wt.push(Math.max(0, 1 - Math.abs(r - j)));
  scrimEl.style.opacity = (1 - 0.55 * wt[0]).toFixed(3);
  sc?.render({ dt, wt, cur, phase, ptr, reduce });
}

/* ---------- init ---------- */
layout();
setTheme('oscuro');
const hi = hashIdx();
if (hi >= 0) {
  goTo(hi, false);
  su = TARGET[hi];
} else su = readScroll();
$('#stage').scrollTo(0, 0);
/* el navegador puede re-aplicar el scroll nativo al ancla tras la carga: se corrige */
addEventListener('load', () => {
  const i = hashIdx();
  if (i >= 0 && Math.abs(readScroll() - TARGET[i]) < 0.5) {
    goTo(i, false);
    su = TARGET[i];
  }
  $('#stage').scrollTo(0, 0);
});
applyPanels(sceneRing(su));
try {
  scroller.focus({ preventScroll: true });
} catch (e) {
  /* sin foco */
}
requestAnimationFrame((t) => {
  clockDt = t;
  frame(t);
});
