import * as THREE from 'three';
import { EXPERIENCE_CONFIG } from '../config/experience';
import { NeonGlassUniforms } from './NeonGlassShader';

const MOTE_VERTEX = /* glsl */ `
  attribute float aSize;
  attribute float aAlpha;
  attribute vec3 aColor;

  uniform float uPixelRatio;

  varying float vAlpha;
  varying vec3 vColor;

  void main() {
    vAlpha = aAlpha;
    vColor = aColor;

    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mvPos;
    // Crisp faceted micro-diamond sparks — slightly fuller while staying razor-sharp
    gl_PointSize = clamp(aSize * uPixelRatio * (5.6 / max(-mvPos.z, 1.0)), 2.0, 9.2 * uPixelRatio);
  }
`;

const MOTE_FRAGMENT = /* glsl */ `
  precision mediump float;

  varying float vAlpha;
  varying vec3 vColor;

  void main() {
    if (vAlpha <= 0.005) discard;
    vec2 p = gl_PointCoord - 0.5;
    // Razor-sharp faceted micro-diamond crystal spark (no wide muddy blur!)
    float d = abs(p.x) + abs(p.y);
    float glint = 1.0 - smoothstep(0.24, 0.45, d);
    if (glint <= 0.01) discard;
    gl_FragColor = vec4(vColor, glint * vAlpha);
  }
`;

const FINGER_HALO_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const FINGER_HALO_FRAGMENT = /* glsl */ `
  precision highp float;

  uniform float uIntensity;
  uniform float uTime;
  uniform vec3 uPrimary;

  varying vec2 vUv;

  void main() {
    if (uIntensity <= 0.004) discard;
    vec2 p = (vUv - 0.5) * 2.0;
    float r = length(p);
    // Strict circular mask hits 0.0 well inside the quad — mathematically ZERO square halo edges!
    if (r >= 0.92) discard;

    float edgeFade = smoothstep(0.92, 0.15, r);
    // Tight pinpoint crimson ember + delicate crisp circular ring + subtle smooth radial falloff
    float core = exp(-r * r * 48.0) * 0.72;
    float softAura = exp(-r * r * 7.5) * 0.2 * edgeFade;
    float ringR = 0.28 + 0.018 * sin(uTime * 3.8);
    float ring = exp(-pow((r - ringR) * 42.0, 2.0)) * 0.42 * edgeFade;

    float alpha = (core + softAura + ring) * clamp(uIntensity, 0.0, 1.0);
    // Pure rich crimson-red light (never harsh white)
    vec3 col = mix(uPrimary, vec3(1.0, 0.24, 0.34), core);
    gl_FragColor = vec4(col, alpha);
  }
`;

interface Mote {
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  home: THREE.Vector3;
  phase: number;
  baseSize: number;
  burstLife: number;
  isBurst: boolean;
}

export class ParticleField {
  public readonly group = new THREE.Group();

  private readonly motes: Mote[] = [];
  private readonly geometry: THREE.BufferGeometry;
  private readonly positions: Float32Array;
  private readonly sizes: Float32Array;
  private readonly alphas: Float32Array;
  private readonly colors: Float32Array;
  private readonly moteMat: THREE.ShaderMaterial;

  private readonly ambientCount = 340;
  private readonly burstCount = 170;
  private burstCursor = 0;

  private readonly fingerHalo: THREE.Mesh;
  private readonly fingerHaloMat: THREE.ShaderMaterial;

  constructor(private readonly sharedUniforms: NeonGlassUniforms) {
    const c = EXPERIENCE_CONFIG.colors;
    const total = this.ambientCount + this.burstCount;

    this.positions = new Float32Array(total * 3);
    this.sizes = new Float32Array(total);
    this.alphas = new Float32Array(total);
    this.colors = new Float32Array(total * 3);

    const colDarkRuby = new THREE.Color(0xa80018);
    const colCrimson = new THREE.Color(0xe60020);
    const colScarlet = new THREE.Color(0xff142e);

    for (let i = 0; i < total; i++) {
      const isBurst = i >= this.ambientCount;
      const radius = 0.48 + Math.random() * 2.25;
      const theta = Math.random() * Math.PI * 2;
      const y = -2.15 + Math.random() * 4.55;

      const home = new THREE.Vector3(
        Math.cos(theta) * radius,
        y,
        Math.sin(theta) * radius * 0.85
      );

      this.motes.push({
        pos: home.clone(),
        vel: new THREE.Vector3(),
        home,
        phase: Math.random() * Math.PI * 2,
        baseSize: isBurst ? 2.6 + Math.random() * 2.2 : 1.85 + Math.random() * 1.85,
        burstLife: 0,
        isBurst,
      });

      const pick = Math.random();
      const col = pick < 0.32 ? colDarkRuby : pick < 0.72 ? colCrimson : colScarlet;
      this.colors[i * 3] = col.r;
      this.colors[i * 3 + 1] = col.g;
      this.colors[i * 3 + 2] = col.b;
      this.sizes[i] = this.motes[i].baseSize;
      this.alphas[i] = 0;
    }

    this.geometry = new THREE.BufferGeometry();
    this.geometry.setAttribute('position', new THREE.BufferAttribute(this.positions, 3));
    this.geometry.setAttribute('aSize', new THREE.BufferAttribute(this.sizes, 1));
    this.geometry.setAttribute('aAlpha', new THREE.BufferAttribute(this.alphas, 1));
    this.geometry.setAttribute('aColor', new THREE.BufferAttribute(this.colors, 3));

    this.moteMat = new THREE.ShaderMaterial({
      uniforms: {
        uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
      },
      vertexShader: MOTE_VERTEX,
      fragmentShader: MOTE_FRAGMENT,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const points = new THREE.Points(this.geometry, this.moteMat);
    points.frustumCulled = false;
    this.group.add(points);

    // Subtle circular crimson touch-light indicator (generous quad size with strict r < 0.92 circular falloff)
    this.fingerHaloMat = new THREE.ShaderMaterial({
      uniforms: {
        uIntensity: { value: 0 },
        uTime: sharedUniforms.uTime,
        uPrimary: { value: new THREE.Color(c.fingerLight) },
      },
      vertexShader: FINGER_HALO_VERTEX,
      fragmentShader: FINGER_HALO_FRAGMENT,
      transparent: true,
      depthWrite: false,
      depthTest: false,
      blending: THREE.AdditiveBlending,
    });
    this.fingerHalo = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 1.15), this.fingerHaloMat);
    this.fingerHalo.renderOrder = 20;
    this.group.add(this.fingerHalo);
  }

  public setPixelRatio(dpr: number): void {
    this.moteMat.uniforms.uPixelRatio.value = dpr;
  }

  /** Emits a crisp burst of pinpoint red crystal sparks from a 3D origin */
  public emitBurst(origin: THREE.Vector3, count = 34, speed = 1.6): void {
    for (let i = 0; i < count; i++) {
      const idx = this.ambientCount + (this.burstCursor % this.burstCount);
      this.burstCursor++;

      const m = this.motes[idx];
      m.pos.copy(origin);
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const spd = speed * (0.45 + Math.random() * 0.9);
      m.vel.set(
        Math.sin(phi) * Math.cos(theta) * spd,
        Math.abs(Math.cos(phi)) * spd * 0.8 + 0.3,
        Math.sin(phi) * Math.sin(theta) * spd
      );
      m.burstLife = 1.0;
    }
  }

  public update(dt: number, elapsed: number, camera: THREE.Camera): void {
    const fingerPos = this.sharedUniforms.uFingerPos.value;
    const fingerIntensity = this.sharedUniforms.uFingerIntensity.value;
    const awakeness = this.sharedUniforms.uAwakeness.value;
    const pulseStrength = this.sharedUniforms.uPulseStrength.value;

    this.fingerHalo.position.copy(fingerPos);
    this.fingerHalo.quaternion.copy(camera.quaternion);
    // Cleanly vanishes to 0 when finger is lifted (no lingering halo)
    const haloAlpha = fingerIntensity < 0.015 ? 0 : fingerIntensity * 0.46;
    this.fingerHaloMat.uniforms.uIntensity.value = haloAlpha;

    const damping = Math.exp(-3.1 * dt);
    const burstDrag = Math.exp(-2.1 * dt);

    for (let i = 0; i < this.motes.length; i++) {
      const m = this.motes[i];

      if (m.isBurst) {
        if (m.burstLife <= 0) {
          this.alphas[i] = 0;
          continue;
        }
        m.burstLife = Math.max(0, m.burstLife - dt * 0.78);
        m.vel.multiplyScalar(burstDrag);
        m.vel.y += 0.2 * dt;
        m.pos.addScaledVector(m.vel, dt);

        this.alphas[i] = Math.pow(m.burstLife, 1.4) * 0.88;
        this.sizes[i] = m.baseSize * (0.6 + 0.45 * m.burstLife);
      } else {
        const targetX = m.home.x + Math.cos(elapsed * 0.34 + m.phase) * 0.16;
        const targetY = m.home.y + Math.sin(elapsed * 0.46 + m.phase * 1.3) * 0.2;
        const targetZ = m.home.z + Math.sin(elapsed * 0.28 + m.phase) * 0.14;

        m.vel.x += (targetX - m.pos.x) * 1.15 * dt;
        m.vel.y += (targetY - m.pos.y) * 1.15 * dt;
        m.vel.z += (targetZ - m.pos.z) * 1.15 * dt;

        // Magnetic pull toward her finger light source
        let nearFingerBoost = 0;
        if (fingerIntensity > 0.05) {
          const dx = fingerPos.x - m.pos.x;
          const dy = fingerPos.y - m.pos.y;
          const dz = fingerPos.z - m.pos.z;
          const distSq = dx * dx + dy * dy + dz * dz;
          if (distSq < 4.0 && distSq > 0.04) {
            const dist = Math.sqrt(distSq);
            const pull = (1.0 / (0.38 + distSq)) * fingerIntensity * 2.1;
            m.vel.x += ((dx / dist) * pull - (dy / dist) * pull * 0.26) * dt;
            m.vel.y += ((dy / dist) * pull + (dx / dist) * pull * 0.26) * dt;
            m.vel.z += (dz / dist) * pull * 0.65 * dt;
            nearFingerBoost = Math.exp(-distSq * 0.9) * fingerIntensity;
          }
        }

        m.vel.multiplyScalar(damping);
        m.pos.addScaledVector(m.vel, dt);

        const twinkle = 0.45 + 0.55 * Math.sin(elapsed * 2.4 + m.phase * 2.2);
        const baseAlpha = 0.06 + 0.34 * awakeness;
        this.alphas[i] = Math.min(
          0.92,
          (baseAlpha + nearFingerBoost * 0.55 + pulseStrength * 0.2) * (0.4 + 0.6 * twinkle)
        );
        this.sizes[i] = m.baseSize * (0.8 + 0.3 * twinkle + nearFingerBoost * 0.35);
      }

      this.positions[i * 3] = m.pos.x;
      this.positions[i * 3 + 1] = m.pos.y;
      this.positions[i * 3 + 2] = m.pos.z;
    }

    (this.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;
    (this.geometry.attributes.aAlpha as THREE.BufferAttribute).needsUpdate = true;
    (this.geometry.attributes.aSize as THREE.BufferAttribute).needsUpdate = true;
  }
}
