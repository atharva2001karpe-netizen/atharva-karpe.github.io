/* --------------------------------------------------------------------------
   Point-cloud targets for the morphing particle field.
   Every generator fills a Float32Array of `count` xyz triples, so particle i
   in one shape flies to particle i in the next.
     0  cloud   — the Salesforce cloud (hero, contact)
     1  globe   — fibonacci sphere with an orbit ring (about, results)
     2  wave    — a rippling data fabric (work, toolkit)
     3  helix   — double helix with rungs (customers, experience)
     4  galaxy  — three-armed spiral (integration map, trajectory)
   The last DUST share of each array is shared ambient dust, so the
   background never collapses entirely into a shape.
   -------------------------------------------------------------------------- */

const DUST = 0.1;
const TAU = Math.PI * 2;

// Small seeded PRNG so every visit renders the same composition.
function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function randomOnSphere(r) {
  const u = r() * 2 - 1;
  const th = r() * TAU;
  const s = Math.sqrt(1 - u * u);
  return [s * Math.cos(th), s * Math.sin(th), u];
}

function cloud(n, r) {
  const out = new Float32Array(n * 3);
  const balls = [
    { c: [-1.75, -0.35, 0], r: 1.05 },
    { c: [-0.6, 0.55, 0], r: 1.35 },
    { c: [0.85, 0.45, 0], r: 1.2 },
    { c: [1.95, -0.3, 0], r: 0.98 },
    { c: [0.15, -0.55, 0], r: 1.15 },
  ];
  const areas = balls.map((b) => b.r * b.r);
  const total = areas.reduce((a, b) => a + b, 0);
  let i = 0;
  let guard = 0;
  while (i < n && guard < n * 40) {
    guard++;
    let pick = r() * total;
    let k = 0;
    while (pick > areas[k]) pick -= areas[k++];
    const b = balls[k];
    const [x, y, z] = randomOnSphere(r);
    const shell = 1 + (r() - 0.5) * 0.06; // slight thickness
    const p = [b.c[0] + x * b.r * shell, b.c[1] + y * b.r * shell, b.c[2] + z * b.r * shell];
    const inside = balls.some((o, j) => j !== k && Math.hypot(p[0] - o.c[0], p[1] - o.c[1], p[2] - o.c[2]) < o.r * 0.985);
    if (inside) continue;
    // Flatten the base so it reads like the classic cloud silhouette.
    if (p[1] < -1.25) p[1] = -1.25 - (p[1] + 1.25) * 0.08;
    out[i * 3] = p[0] * 1.15;
    out[i * 3 + 1] = p[1] * 1.15;
    out[i * 3 + 2] = p[2] * 0.75;
    i++;
  }
  return out;
}

function globe(n, r) {
  const out = new Float32Array(n * 3);
  const ringShare = 0.24;
  const nSphere = Math.floor(n * (1 - ringShare));
  const R = 2.35;
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < nSphere; i++) {
    const y = 1 - (i / (nSphere - 1)) * 2;
    const rad = Math.sqrt(1 - y * y);
    const th = golden * i;
    out[i * 3] = Math.cos(th) * rad * R;
    out[i * 3 + 1] = y * R;
    out[i * 3 + 2] = Math.sin(th) * rad * R;
  }
  const tilt = 0.42;
  for (let i = nSphere; i < n; i++) {
    const a = r() * TAU;
    const rr = 3.3 + r() * 0.75 + (r() < 0.15 ? r() * 0.6 : 0);
    const x = Math.cos(a) * rr;
    const z = Math.sin(a) * rr;
    const y = (r() - 0.5) * 0.05;
    out[i * 3] = x;
    out[i * 3 + 1] = y * Math.cos(tilt) - z * Math.sin(tilt);
    out[i * 3 + 2] = y * Math.sin(tilt) + z * Math.cos(tilt);
  }
  return out;
}

function wave(n) {
  const out = new Float32Array(n * 3);
  const cols = Math.ceil(Math.sqrt(n * 1.8));
  const rows = Math.ceil(n / cols);
  for (let i = 0; i < n; i++) {
    const cx = i % cols;
    const cz = Math.floor(i / cols);
    const x = (cx / (cols - 1) - 0.5) * 13;
    const z = (cz / (rows - 1) - 0.5) * 7;
    const y = Math.sin(x * 0.7) * Math.cos(z * 0.9) * 0.55 + Math.sin(x * 0.25 + z * 0.4) * 0.35;
    out[i * 3] = x;
    out[i * 3 + 1] = y - 0.6;
    out[i * 3 + 2] = z;
  }
  return out;
}

function helix(n, r) {
  const out = new Float32Array(n * 3);
  const len = 11;
  const R = 1.25;
  const turns = 3.2;
  const rungShare = 0.22;
  for (let i = 0; i < n; i++) {
    const t = r();
    const x = (t - 0.5) * len;
    const a = t * turns * TAU;
    let y;
    let z;
    if (r() < rungShare) {
      // Rungs: snap to evenly spaced base pairs and interpolate between strands.
      const k = Math.round(t * 46) / 46;
      const ak = k * turns * TAU;
      const s = r() * 2 - 1;
      y = Math.cos(ak) * R * s;
      z = Math.sin(ak) * R * s;
      out[i * 3] = (k - 0.5) * len;
      out[i * 3 + 1] = y;
      out[i * 3 + 2] = z;
      continue;
    }
    const strand = r() < 0.5 ? 0 : Math.PI;
    const j = 0.07;
    y = Math.cos(a + strand) * R + (r() - 0.5) * j;
    z = Math.sin(a + strand) * R + (r() - 0.5) * j;
    out[i * 3] = x;
    out[i * 3 + 1] = y;
    out[i * 3 + 2] = z;
  }
  return out;
}

function galaxy(n, r) {
  const out = new Float32Array(n * 3);
  const arms = 3;
  const Rmax = 4.8;
  for (let i = 0; i < n; i++) {
    const rad = Math.pow(r(), 1.6) * Rmax;
    const arm = ((i % arms) / arms) * TAU;
    const spin = rad * 1.05;
    const spread = Math.pow(r(), 2.4) * (0.15 + rad * 0.22);
    const sa = r() * TAU;
    const x = Math.cos(arm + spin) * rad + Math.cos(sa) * spread;
    const z = Math.sin(arm + spin) * rad + Math.sin(sa) * spread;
    const y = (r() - 0.5) * 0.25 * (1 - rad / Rmax) + (r() - 0.5) * spread * 0.4;
    // tilt toward the camera
    const tilt = 1.0;
    out[i * 3] = x;
    out[i * 3 + 1] = y * Math.cos(tilt) - z * Math.sin(tilt);
    out[i * 3 + 2] = y * Math.sin(tilt) + z * Math.cos(tilt);
  }
  return out;
}

function dust(n, r) {
  const out = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    out[i * 3] = (r() - 0.5) * 18;
    out[i * 3 + 1] = (r() - 0.5) * 11;
    out[i * 3 + 2] = (r() - 0.5) * 8 - 1;
  }
  return out;
}

export function buildShapes(count) {
  const nDust = Math.floor(count * DUST);
  const nShape = count - nDust;
  const ambient = dust(nDust, rng(7));
  const gens = [cloud, globe, wave, helix, galaxy];
  return gens.map((g, k) => {
    const arr = new Float32Array(count * 3);
    arr.set(g(nShape, rng(101 + k * 17)));
    arr.set(ambient, nShape * 3);
    return arr;
  });
}

export function buildRandoms(count) {
  const r = rng(2024);
  const out = new Float32Array(count * 4);
  for (let i = 0; i < out.length; i++) out[i] = r();
  return out;
}
