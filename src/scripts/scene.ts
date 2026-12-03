/**
 * Escena WebGL de partículas (Three.js). Se carga en diferido desde main.ts.
 * Siete formas: red, lóbulos, satélites, hélice, anillos, malla ondulante, glifo de WhatsApp.
 */
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  ColorManagement,
  Group,
  NormalBlending,
  PerspectiveCamera,
  Points,
  Scene,
  ShaderMaterial,
  Sphere,
  Vector3,
  WebGLRenderer,
} from 'three';
import { whatsapp } from '../data/site';

export interface SceneFrame {
  dt: number;
  wt: number[]; // peso de cada forma (7)
  cur: number; // caso al frente
  phase: number; // fase continua de casos
  ptr: { x: number; y: number };
  reduce: boolean;
}

export interface ParticleScene {
  setTheme(t: 'oscuro' | 'claro'): void;
  layout(w: number, h: number): void;
  render(f: SceneFrame): void;
}

const PAL = {
  oscuro: { bg: 0x0b0c0e, a: '#E9A26B', b: '#FFF1DC', c: '#5E7186', add: true, alpha: 0.62 },
  claro: { bg: 0xf1eee8, a: '#1A1C20', b: '#B4541A', c: '#6B7480', add: false, alpha: 0.8 },
} as const;

const NSHAPES = 7;

function mul(seed: number) {
  let a = seed;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const sm = (x: number) => {
  x = Math.max(0, Math.min(1, x));
  return x * x * (3 - 2 * x);
};

/** Cede el hilo principal entre formas para no generar tareas largas (TBT). */
const tick = () => new Promise<void>((res) => setTimeout(res, 0));

export async function createScene(canvas: HTMLCanvasElement, mobile: boolean): Promise<ParticleScene | null> {
  // El prototipo (r128) escribía los colores tal cual; se mantiene ese comportamiento.
  ColorManagement.enabled = false;

  const N = mobile ? 6000 : 18000;
  const rnd = mul(20040417);
  const gauss = () => (rnd() + rnd() + rnd() + rnd() - 2) * 0.9;
  const unitV = (): [number, number, number] => {
    const x = gauss(), y = gauss(), z = gauss(), l = Math.hypot(x, y, z) || 1;
    return [x / l, y / l, z / l];
  };

  const shapes: Float32Array[] = [];
  const sat = new Float32Array(N).fill(-1);
  for (let q = 0; q < NSHAPES; q++) shapes.push(new Float32Array(N * 3));

  /* 1 · red inmersiva */
  {
    const M = mobile ? 200 : 440;
    const nodes: number[][] = [];
    const edges: number[][] = [];
    for (let i = 0; i < M; i++) {
      let z = (rnd() + rnd() - 1) * 1.25;
      if (i % 40 === 0) z = 1.05 + rnd() * 0.2;
      nodes.push([gauss() * 0.72, gauss() * 0.68, z]);
    }
    for (let i = 0; i < M; i++) {
      const ds: number[][] = [];
      for (let j = 0; j < M; j++) {
        if (j === i) continue;
        const dx = (nodes[i][0] - nodes[j][0]) * 1.6, dy = nodes[i][1] - nodes[j][1], dz = (nodes[i][2] - nodes[j][2]) * 1.3;
        ds.push([dx * dx + dy * dy + dz * dz, j]);
      }
      ds.sort((a, b) => a[0] - b[0]);
      for (let k = 0; k < 3; k++) edges.push([i, ds[k][1]]);
    }
    const s0 = shapes[0];
    for (let i = 0; i < N; i++) {
      let x: number, y: number, z2: number;
      if (i % 100 < 24) {
        const n = nodes[(rnd() * M) | 0];
        x = n[0] + gauss() * 0.009; y = n[1] + gauss() * 0.009; z2 = n[2] + gauss() * 0.009;
      } else {
        const e = edges[(rnd() * edges.length) | 0], A = nodes[e[0]], B = nodes[e[1]], t = rnd();
        x = A[0] + (B[0] - A[0]) * t + gauss() * 0.003;
        y = A[1] + (B[1] - A[1]) * t + gauss() * 0.003;
        z2 = A[2] + (B[2] - A[2]) * t + gauss() * 0.003;
      }
      s0[i * 3] = x; s0[i * 3 + 1] = y; s0[i * 3 + 2] = z2;
    }
  }
  await tick();
  /* 2 · cuatro lóbulos */
  {
    const D = ([[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]] as number[][]).map((v) => {
      const l = Math.hypot(v[0], v[1], v[2]);
      return [v[0] / l, v[1] / l, v[2] / l];
    });
    const fr = D.map((d) => {
      let u = [d[1], -d[0], 0];
      const l = Math.hypot(u[0], u[1]) || 1;
      u = [u[0] / l, u[1] / l, 0];
      const w = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]];
      return { d, u, w };
    });
    const s = shapes[1];
    for (let i = 0; i < N; i++) {
      const f = fr[i % 4], v = unitV(), sh = rnd() < 0.72 ? 1 : Math.cbrt(rnd());
      const la = 1.05 * (1 + 0.25 * Math.sin(v[0] * 5)), lb = 0.58 * (1 - 0.35 * v[0]);
      const al = v[0] * la * sh, bu = v[1] * lb * sh, bw = v[2] * lb * sh, cc = 1.7;
      for (let k = 0; k < 3; k++) s[i * 3 + k] = f.d[k] * (cc + al) + f.u[k] * bu + f.w[k] * bw;
    }
  }
  await tick();
  /* 3 · seis satélites */
  {
    const s = shapes[2], R = 2.1;
    for (let i = 0; i < N; i++) {
      const u = i / N;
      let x: number, y: number, z: number, id = -1;
      if (u < 0.12) {
        const v = unitV(), r = 0.55 * (rnd() < 0.5 ? 1 : Math.cbrt(rnd()));
        x = v[0] * r; y = v[1] * r; z = v[2] * r;
      } else if (u < 0.74) {
        const k = Math.min(5, (((u - 0.12) / 0.62) * 6) | 0), a = (k * Math.PI) / 3, v2 = unitV(), r2 = 0.42 * (rnd() < 0.55 ? 1 : Math.cbrt(rnd()));
        x = R * Math.sin(a) + v2[0] * r2; y = v2[1] * r2; z = R * Math.cos(a) + v2[2] * r2; id = k;
      } else {
        const a2 = rnd() * Math.PI * 2;
        x = R * Math.sin(a2) + gauss() * 0.015; y = gauss() * 0.02; z = R * Math.cos(a2) + gauss() * 0.015;
      }
      const cz = Math.cos(0.5), sz = Math.sin(0.5), x2 = x * cz - y * sz, y2 = x * sz + y * cz;
      s[i * 3] = x2; s[i * 3 + 1] = y2; s[i * 3 + 2] = z; sat[i] = id;
    }
  }
  await tick();
  /* 4 · hélice / cinta, cuatro vueltas */
  {
    const s = shapes[3], R = 1.1, H = 5.4;
    const pt = (t: number, off: number, w: number, r: number) => {
      const a = t * 4 * Math.PI * 2 + off;
      return [r * Math.cos(a), (t - 0.5) * H + w, r * Math.sin(a)];
    };
    for (let i = 0; i < N; i++) {
      const u = i / N, t = rnd();
      let p: number[];
      if (u < 0.9) {
        const w = (rnd() - 0.5) * 0.26, r = R + gauss() * 0.012;
        p = pt(t, u < 0.45 ? 0 : Math.PI, w, r);
      } else {
        const a = pt(t, 0, 0, R), b = pt(t, Math.PI, 0, R), m = rnd();
        p = [a[0] + (b[0] - a[0]) * m, a[1], a[2] + (b[2] - a[2]) * m];
      }
      s[i * 3] = p[0]; s[i * 3 + 1] = p[1]; s[i * 3 + 2] = p[2];
    }
  }
  await tick();
  /* 5 · anillos de árbol (20) */
  {
    const s = shapes[4], K = 20, cum: number[] = [];
    let tot = 0;
    for (let k = 0; k < K; k++) { tot += 0.18 + k * 0.115; cum.push(tot); }
    for (let i = 0; i < N; i++) {
      const q = rnd() * tot;
      let k = 0;
      while (cum[k] < q) k++;
      const a = rnd() * Math.PI * 2;
      let r = 0.18 + k * 0.115 + gauss() * 0.012 + 0.035 * Math.sin(a * 3 + k * 1.7) + 0.022 * Math.sin(a * 5 + k * 0.9) * (k / K) + 0.03 * Math.sin(a + k) * (k / K);
      if (k % 5 === 4) r += gauss() * 0.01;
      s[i * 3] = r * Math.cos(a); s[i * 3 + 1] = r * Math.sin(a); s[i * 3 + 2] = gauss() * 0.05 + (k - 10) * 0.012;
    }
  }
  await tick();
  /* 6 · malla ondulante (Preguntas): plano de líneas con oleaje, inclinado hacia cámara */
  {
    const s = shapes[5], G = 20, W = 3.7, D = 3.8, tilt = -0.85, roll = 0.16;
    const ct = Math.cos(tilt), st = Math.sin(tilt), cr = Math.cos(roll), sr = Math.sin(roll);
    for (let i = 0; i < N; i++) {
      const along = rnd() < 0.5, line = ((rnd() * (G + 1)) | 0) / G, t = rnd();
      const u = along ? t : line, v = along ? line : t;
      const x = (u - 0.5) * W + gauss() * 0.006, y = (v - 0.5) * D + gauss() * 0.006;
      const z = 0.34 * Math.sin(x * 1.7 + y * 0.9) + 0.2 * Math.cos(y * 2.2 - x * 0.8) + 0.1 * Math.sin(x * 3.1 + y * 2.3) + gauss() * 0.006;
      const y1 = y * ct - z * st, z1 = y * st + z * ct;
      s[i * 3] = x * cr - y1 * sr; s[i * 3 + 1] = x * sr + y1 * cr; s[i * 3 + 2] = z1;
    }
  }
  await tick();
  /* 7 · glifo de WhatsApp muestreado de un path */
  {
    const s = shapes[6], S = 256, pts: number[] = [];
    try {
      const c = document.createElement('canvas');
      c.width = c.height = S;
      const x = c.getContext('2d')!;
      x.scale(S / 24, S / 24);
      x.fillStyle = '#fff';
      x.fill(new Path2D(whatsapp.path), 'evenodd');
      const d = x.getImageData(0, 0, S, S).data;
      for (let py = 0; py < S; py++) for (let px = 0; px < S; px++) if (d[(py * S + px) * 4 + 3] > 110) pts.push(px, py);
    } catch (e) { /* sin canvas 2D: círculo de respaldo */ }
    const cnt = pts.length / 2;
    for (let i = 0; i < N; i++) {
      let X: number, Y: number;
      if (cnt) {
        const j = ((rnd() * cnt) | 0) * 2;
        X = (pts[j] + rnd()) / S - 0.5; Y = (pts[j + 1] + rnd()) / S - 0.5;
      } else {
        const a = rnd() * 6.283;
        X = Math.cos(a) * 0.45; Y = Math.sin(a) * 0.45;
      }
      s[i * 3] = X * 4.7; s[i * 3 + 1] = -Y * 4.7; s[i * 3 + 2] = gauss() * 0.07;
    }
  }

  await tick();
  let renderer: WebGLRenderer, cam: PerspectiveCamera, group: Group, mat: ShaderMaterial;
  const scene = new Scene();
  try {
    renderer = new WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    cam = new PerspectiveCamera(45, 1, 0.1, 60);
    cam.position.set(0, 0, 7);
    const geo = new BufferGeometry();
    const rr = new Float32Array(N * 4);
    for (let i = 0; i < N; i++) { rr[i * 4] = rnd(); rr[i * 4 + 1] = rnd(); rr[i * 4 + 2] = rnd(); rr[i * 4 + 3] = sat[i]; }
    geo.setAttribute('position', new BufferAttribute(shapes[0], 3));
    ['aB', 'aC', 'aD', 'aE', 'aF', 'aG'].forEach((n, k) => geo.setAttribute(n, new BufferAttribute(shapes[k + 1], 3)));
    geo.setAttribute('aR', new BufferAttribute(rr, 4));
    geo.boundingSphere = new Sphere(new Vector3(), 20);
    mat = new ShaderMaterial({
      transparent: true,
      depthWrite: false,
      depthTest: false,
      uniforms: {
        uW: { value: [1, 0, 0, 0, 0, 0, 0] },
        uT: { value: 0 },
        uK: { value: 1000 },
        uSize: { value: mobile ? 0.034 : 0.021 },
        uFront: { value: 0 },
        uAlpha: { value: 0.6 },
        uVol: { value: new Vector3(5, 3, 5) },
        uOff: { value: new Vector3() },
        uMob: { value: mobile ? 1 : 0 },
        cA: { value: new Color() },
        cB: { value: new Color() },
        cC: { value: new Color() },
      },
      vertexShader: [
        'attribute vec3 aB,aC,aD,aE,aF,aG;attribute vec4 aR;',
        'uniform float uW[7];uniform float uT,uK,uSize,uFront,uAlpha,uMob;uniform vec3 uVol,uOff,cA,cB,cC;',
        'varying vec3 vC;varying float vA,vB;',
        'void main(){',
        ' vec3 p0=position*uVol+uOff+vec3(sin(uT*.12+position.y*1.3+position.z),cos(uT*.1+position.x*1.1),sin(uT*.09+position.x+position.y))*.28;',
        ' vec3 p=p0*uW[0]+aB*uW[1]+aC*uW[2]+aD*uW[3]+aE*uW[4]+aF*uW[5]+aG*uW[6];',
        ' float mx=max(max(max(max(uW[0],uW[1]),max(uW[2],uW[3])),max(uW[4],uW[5])),uW[6]);',
        ' float tr=clamp((1.0-mx)*2.0,0.0,1.0);',
        ' float s=aR.x*40.0;',
        ' vec3 q=p*.9+vec3(uT*.12);',
        ' vec3 nz=vec3(sin(q.y*2.1+s+uT*.4)+sin(q.z*1.3-uT*.3),sin(q.z*2.3+s*1.3+uT*.35)+sin(q.x*1.1+uT*.2),sin(q.x*2.0+s*.7+uT*.45)+sin(q.y*1.4-uT*.25));',
        ' p+=nz*(.02+tr*.5);',
        ' vec3 dir=normalize(vec3(sin(s*1.7),cos(s*2.3),sin(s*3.1))+.001);',
        ' p+=dir*tr*(.4+aR.z)*1.5;',
        ' vec4 mv=modelViewMatrix*vec4(p,1.0);',
        ' float dist=max(-mv.z,.05);',
        ' float bk=uW[0]*smoothstep(.4,5.0,abs(dist-7.0));',
        ' vec4 cp=projectionMatrix*mv;vec2 nd=cp.xy/cp.w;',
        ' float msk=uMob>.5?smoothstep(.25,-.6,nd.y):1.0-smoothstep(-.9,.2,nd.x);',
        ' float near=clamp((9.6+mv.z)/5.2,0.0,1.0);',
        ' float hl=0.0;float dim=1.0;',
        ' if(aR.w>-.5){float f=1.0-step(.5,abs(aR.w-uFront));hl=f*uW[2];dim=1.0-.5*uW[2]*(1.0-f);}',
        ' float e=clamp(aR.y*.7+near*.45+hl*.6+.08*sin(uT*.8+s),0.0,1.0);',
        ' vec3 col=aR.y<.33?mix(cC,cB,near*.35+hl*.5):mix(cA,cB,e);',
        ' vC=col;vB=bk;',
        ' vA=uAlpha*dim*(.45+.55*near)*(.7+.6*aR.z)*(1.0-bk*.6)*(1.0+uW[0]*.5*(1.0-bk))*(1.0-.5*uW[0]*msk)*smoothstep(.5,1.6,dist);',
        ' gl_PointSize=min(uSize*uK*(.6+aR.z*.9+hl*.5)/dist*(1.0+bk*2.4),280.0);',
        ' gl_Position=projectionMatrix*mv;}',
      ].join('\n'),
      fragmentShader: [
        'varying vec3 vC;varying float vA,vB;',
        'void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;float a=(1.0-smoothstep(mix(.12,.0,vB),.5,d))*vA;gl_FragColor=vec4(vC,a);}',
      ].join('\n'),
    });
    const pts = new Points(geo, mat);
    pts.frustumCulled = false;
    group = new Group();
    group.add(pts);
    scene.add(group);
  } catch (err) {
    console.warn('WebGL no disponible', err);
    return null;
  }

  let gx = 0, gy = 0, gs = 1, volBase = [5, 3, 5];
  let clock = 0;
  const psm = { x: 0, y: 0 };

  return {
    setTheme(t) {
      const P = PAL[t];
      renderer.setClearColor(P.bg, 1);
      mat.uniforms.cA.value.set(P.a);
      mat.uniforms.cB.value.set(P.b);
      mat.uniforms.cC.value.set(P.c);
      mat.uniforms.uAlpha.value = P.alpha;
      mat.blending = P.add ? AdditiveBlending : NormalBlending;
      mat.needsUpdate = true;
    },
    layout(W, H) {
      renderer.setSize(W, H, false);
      cam.aspect = W / H;
      cam.updateProjectionMatrix();
      mat.uniforms.uK.value = renderer.domElement.height / (2 * Math.tan((22.5 * Math.PI) / 180));
      const hh = Math.tan((22.5 * Math.PI) / 180) * 7, hw = hh * cam.aspect;
      if (W < 720) { gs = Math.min(1, (hw * 0.92) / 2.45); gx = 0; gy = hh * 0.4; }
      else { gs = Math.min(1, (hw * 0.52) / 2.3); gx = hw * 0.43; gy = 0; }
      volBase = [(hw * 1.55) / gs, (hh * 1.5) / gs, 5.2 / gs];
      mat.uniforms.uOff.value.set(-gx / gs, -gy / gs, 0);
    },
    render({ dt, wt, cur, phase, ptr, reduce }) {
      clock += dt * (reduce ? 0.12 : 1);
      mat.uniforms.uW.value = wt;
      mat.uniforms.uT.value = clock;
      mat.uniforms.uFront.value = cur;
      psm.x += (ptr.x - psm.x) * (1 - Math.exp(-dt * 3));
      psm.y += (ptr.y - psm.y) * (1 - Math.exp(-dt * 3));
      const w3 = wt[2], w5 = wt[4], wFaq = wt[5], w7 = wt[6];
      const sway = (reduce ? 0 : Math.sin(clock * 0.18) * 0.42) + psm.x * 0.35;
      const swayDamp = 1 - 0.85 * w7 - 0.5 * w5 - 0.5 * wFaq - 0.95 * wt[0];
      let ry = sway * swayDamp * (1 - w3) + (-phase * Math.PI / 3) * w3 + psm.x * 0.25 * w3;
      ry += wt[3] * clock * 0.25 * (reduce ? 0 : 1);
      group.rotation.y += (ry - group.rotation.y) * (1 - Math.exp(-dt * 5));
      group.rotation.x += ((0.12 + 0.22 * w3 + psm.y * 0.25 * (1 - 0.7 * w7)) * (1 - 0.9 * wt[0]) - group.rotation.x) * (1 - Math.exp(-dt * 4));
      const ex = reduce ? 1 : (0.9 + 0.1 * sm(clock / 12)) * (1 + 0.02 * Math.sin(clock * 0.2));
      mat.uniforms.uVol.value.set(volBase[0] * ex, volBase[1] * ex, volBase[2] * ex);
      cam.position.x = psm.x * 0.7 * wt[0];
      cam.position.y = -psm.y * 0.45 * wt[0];
      cam.lookAt(0, 0, 0);
      group.scale.setScalar(gs * (1 + 0.012 * Math.sin(clock * 0.9)));
      group.position.set(gx, gy, 0);
      renderer.render(scene, cam);
    },
  };
}
