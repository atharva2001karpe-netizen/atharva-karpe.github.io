import * as THREE from 'three';
import gsap from 'gsap';
import { vertexShader, fragmentShader } from './shaders.js';
import { buildShapes, buildRandoms } from './shapes.js';

/**
 * A single full-viewport WebGL layer that sits behind the whole page.
 * Sections tell it which shape to become, where to sit, and how bright to be.
 */
export class ParticleScene {
  constructor(canvas) {
    this.canvas = canvas;
    this.isMobile = window.matchMedia('(max-width: 820px)').matches;
    this.count = this.isMobile ? 9000 : 22000;

    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: 'high-performance' });
    this.renderer.setClearColor(0x000000, 0);
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
    this.camera.position.set(0, 0, 10);

    this.group = new THREE.Group();
    this.scene.add(this.group);

    const shapes = buildShapes(this.count);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(shapes[0], 3));
    geo.setAttribute('aShape1', new THREE.BufferAttribute(shapes[1], 3));
    geo.setAttribute('aShape2', new THREE.BufferAttribute(shapes[2], 3));
    geo.setAttribute('aShape3', new THREE.BufferAttribute(shapes[3], 3));
    geo.setAttribute('aShape4', new THREE.BufferAttribute(shapes[4], 3));
    geo.setAttribute('aRand', new THREE.BufferAttribute(buildRandoms(this.count), 4));
    // Particles move in the shader, so the CPU-side bounds are meaningless.
    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 50);

    this.uniforms = {
      uTime: { value: 0 },
      uMorph: { value: 0 },
      uSize: { value: this.isMobile ? 34 : 40 },
      uPixelRatio: { value: 1 },
      uVelocity: { value: 0 },
      uMouse: { value: new THREE.Vector3(99, 99, 0) },
      uMouseStrength: { value: 0 },
      uOpacity: { value: 0 },
      uColorA: { value: new THREE.Color('#4d7cff') },
      uColorB: { value: new THREE.Color('#22d3ee') },
      uColorC: { value: new THREE.Color('#a78bfa') },
      uColorD: { value: new THREE.Color('#fbbf24') },
    };

    const mat = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms: this.uniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.points = new THREE.Points(geo, mat);
    this.group.add(this.points);

    // State tweened by the page.
    this.state = { offsetX: 0, rotX: 0.12 };
    this.pointer = { x: 0, y: 0, tx: 0, ty: 0, active: false };
    this.velocity = 0;
    this.t0 = performance.now();
    this.ndc = new THREE.Vector3();

    this.resize = this.resize.bind(this);
    this.tick = this.tick.bind(this);
    window.addEventListener('resize', this.resize);
    window.addEventListener('pointermove', (e) => {
      this.pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
      this.pointer.ty = -(e.clientY / window.innerHeight) * 2 + 1;
      this.pointer.active = true;
    }, { passive: true });
    document.addEventListener('pointerleave', () => { this.pointer.active = false; });
    this.resize();
  }

  resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, this.isMobile ? 1.5 : 1.75);
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(w, h, false);
    this.uniforms.uPixelRatio.value = dpr;
    this.camera.aspect = w / h;
    // Pull back on portrait screens so shapes still fit.
    this.camera.position.z = w / h < 0.8 ? 15 : w / h < 1.2 ? 12 : 10;
    this.camera.updateProjectionMatrix();
    this.xScale = w < 820 ? 0.15 : w < 1200 ? 0.7 : 1;
  }

  /** Smoothly become shape `index` (0-4). */
  morphTo(index) {
    gsap.to(this.uniforms.uMorph, { value: index, duration: 2.2, ease: 'power3.inOut', overwrite: true });
  }
  moveTo(x) {
    gsap.to(this.state, { offsetX: x, duration: 2, ease: 'power3.inOut', overwrite: 'auto' });
  }
  fadeTo(o, duration = 1.2) {
    gsap.to(this.uniforms.uOpacity, { value: o, duration, ease: 'power2.out', overwrite: true });
  }
  setVelocity(v) { this.velocity = v; }

  start() { gsap.ticker.add(this.tick); }

  tick() {
    const t = (performance.now() - this.t0) / 1000;
    const u = this.uniforms;
    u.uTime.value = t;

    // Ease scroll velocity into the shader for a "wind" effect.
    const v = Math.min(Math.abs(this.velocity) / 40, 1);
    u.uVelocity.value += (v - u.uVelocity.value) * 0.08;

    // Pointer → world position on the z = 0 plane.
    const p = this.pointer;
    p.x += (p.tx - p.x) * 0.08;
    p.y += (p.ty - p.y) * 0.08;
    this.ndc.set(p.x, p.y, 0.5).unproject(this.camera);
    const dir = this.ndc.sub(this.camera.position).normalize();
    const dist = -this.camera.position.z / dir.z;
    u.uMouse.value.copy(this.camera.position).add(dir.multiplyScalar(dist));
    u.uMouseStrength.value += ((p.active ? 1 : 0) - u.uMouseStrength.value) * 0.05;

    // Slow idle rotation + parallax tilt toward the cursor.
    const g = this.group;
    // Sway rather than spin, so flat shapes (cloud, wave) never turn edge-on.
    g.rotation.y = Math.sin(t * 0.18) * 0.5 + p.x * 0.3;
    g.rotation.x = this.state.rotX - p.y * 0.12;
    g.position.x = this.state.offsetX * this.xScale;
    g.position.y = Math.sin(t * 0.4) * 0.08;

    // Invisible (the hero black hole owns the screen): skip the draw entirely.
    if (u.uOpacity.value < 0.004) { if (!this.blank) { this.renderer.clear(); this.blank = true; } return; }
    this.blank = false;
    this.renderer.render(this.scene, this.camera);
  }
}
