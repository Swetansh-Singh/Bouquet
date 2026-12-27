import * as THREE from 'three';
import { EXPERIENCE_CONFIG } from '../config/experience';
import { NeonGlassUniforms } from './NeonGlassShader';

const SPARK_VERTEX = /* glsl */ `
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
    // Ultra-crisp pinpoint sparks (never blurry blobs)
    gl_PointSize = clamp(aSize * uPixelRatio * (4.2 / max(-mvPos.z, 1.0)), 1.5, 7.5 * uPixelRatio);
  }
`;

const SPARK_FRAGMENT = /* glsl */ `
  precision mediump float;

  varying float vAlpha;
  varying vec3 vColor;

  void main() {
    if (vAlpha <= 0.005) discard;
    vec2 p = gl_PointCoord - 0.5;
    // Sharp micro-diamond glint with crisp edge anti-aliasing
    float d = abs(p.x) + abs(p.y);
    float shape = 1.0 - smoothstep(0.28, 0.46, d);
    if (shape <= 0.01) discard;
    gl_FragColor = vec4(vColor, shape * vAlpha);
  }
`;

interface LetterUnit {
  el: HTMLSpanElement;
  isName: boolean;
  delay: number;
  centerX: number;
  centerY: number;
  reveal: number;
  currentGlow: number;
  wavePhase: number;
}

interface ArrivalSpark {
  start: THREE.Vector3;
  control: THREE.Vector3;
  targetWorld: THREE.Vector3;
  currentWorld: THREE.Vector3;
  delay: number;
  duration: number;
  size: number;
  letterIndex: number;
}

/**
 * Crisp Vectorized Living Typography ("I love you" / "Chayanika")
 * - Rendered as true sub-pixel vector HTML fonts (zero WebGL blur!)
 * - Emerges organically as razor-sharp red sparks stream upward from the 3D rose petal tips
 * - Moves in smooth 120 Hz 3D parallax & illuminates letter-by-letter from her finger light
 */
export class LivingText {
  private readonly containerEl: HTMLElement | null;
  private readonly leadEl: HTMLElement | null;
  private readonly nameEl: HTMLElement | null;
  private readonly letters: LetterUnit[] = [];

  private readonly sparks: ArrivalSpark[] = [];
  private readonly sparkGeometry: THREE.BufferGeometry;
  private readonly sparkPositions: Float32Array;
  private readonly sparkSizes: Float32Array;
  private readonly sparkAlphas: Float32Array;
  private readonly sparkMaterial: THREE.ShaderMaterial;
  private readonly sparkPoints: THREE.Points;

  private active = false;
  private emergeTime = 0;
  private swayX = 0;
  private swayY = 0;
  private targetSwayX = 0;
  private targetSwayY = 0;
  private pulseWaveTime = -10;
  private pulseOriginNormX = 0.5;
  private fingerClientX = -9999;
  private fingerClientY = -9999;
  private fingerActive = false;

  private readonly raycaster = new THREE.Raycaster();
  private readonly textPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -0.35);

  constructor(private readonly sharedUniforms: NeonGlassUniforms) {
    this.containerEl = document.getElementById('living-text');
    this.leadEl = document.getElementById('living-lead');
    this.nameEl = document.getElementById('living-name');

    this.buildVectorLetters();

    // 160 razor-sharp crimson sparks that stream off the petal tips into the vector letters
    const sparkCount = 160;
    this.sparkPositions = new Float32Array(sparkCount * 3);
    this.sparkSizes = new Float32Array(sparkCount);
    this.sparkAlphas = new Float32Array(sparkCount);
    const sparkColors = new Float32Array(sparkCount * 3);

    const c = EXPERIENCE_CONFIG.colors;
    const colDarkRed = new THREE.Color(c.neonCrimson);
    const colPunchRed = new THREE.Color(c.neonRose);

    for (let i = 0; i < sparkCount; i++) {
      const letterIndex = this.letters.length > 0 ? i % this.letters.length : 0;
      const baseDelay = this.letters[letterIndex]?.delay ?? 0.2;
      this.sparks.push({
        start: new THREE.Vector3(0, 0.2, 0),
        control: new THREE.Vector3(0, 0.8, 0.35),
        targetWorld: new THREE.Vector3(0, 1.4, 0.35),
        currentWorld: new THREE.Vector3(0, 0.2, 0),
        delay: Math.max(0, baseDelay - 0.52) + Math.random() * 0.28,
        duration: 0.72 + Math.random() * 0.35,
        size: 1.8 + Math.random() * 2.1,
        letterIndex,
      });

      const mixCol = colDarkRed.clone().lerp(colPunchRed, Math.random());
      sparkColors[i * 3] = mixCol.r;
      sparkColors[i * 3 + 1] = mixCol.g;
      sparkColors[i * 3 + 2] = mixCol.b;
      this.sparkSizes[i] = this.sparks[i].size;
      this.sparkAlphas[i] = 0;
    }

    this.sparkGeometry = new THREE.BufferGeometry();
    this.sparkGeometry.setAttribute('position', new THREE.BufferAttribute(this.sparkPositions, 3));
    this.sparkGeometry.setAttribute('aSize', new THREE.BufferAttribute(this.sparkSizes, 1));
    this.sparkGeometry.setAttribute('aAlpha', new THREE.BufferAttribute(this.sparkAlphas, 1));
    this.sparkGeometry.setAttribute('aColor', new THREE.BufferAttribute(sparkColors, 3));

    this.sparkMaterial = new THREE.ShaderMaterial({
      uniforms: {
        uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
      },
      vertexShader: SPARK_VERTEX,
      fragmentShader: SPARK_FRAGMENT,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    this.sparkPoints = new THREE.Points(this.sparkGeometry, this.sparkMaterial);
    this.sparkPoints.frustumCulled = false;
  }

  public getSparkObject(): THREE.Points {
    return this.sparkPoints;
  }

  public setPixelRatio(dpr: number): void {
    this.sparkMaterial.uniforms.uPixelRatio.value = dpr;
  }

  private buildVectorLetters(): void {
    if (!this.leadEl || !this.nameEl) return;
    this.leadEl.innerHTML = '';
    this.nameEl.innerHTML = '';
    this.letters.length = 0;

    const addWord = (container: HTMLElement, text: string, isName: boolean, baseOffset: number) => {
      const chars = Array.from(text);
      const mid = (chars.length - 1) * 0.5;
      chars.forEach((ch, idx) => {
        const span = document.createElement('span');
        span.className = 'living-char';
        span.textContent = ch === ' ' ? '\u00A0' : ch;
        container.appendChild(span);

        // Organic center-outward stagger so text blooms naturally out of the rose
        const distFromMid = Math.abs(idx - mid) / Math.max(mid, 1);
        this.letters.push({
          el: span,
          isName,
          delay: baseOffset + distFromMid * 0.42 + idx * 0.025,
          centerX: window.innerWidth * 0.5,
          centerY: window.innerHeight * 0.2,
          reveal: 0,
          currentGlow: 0,
          wavePhase: idx * 0.55 + (isName ? 1.2 : 0),
        });
      });
    };

    addWord(this.leadEl, EXPERIENCE_CONFIG.messageLead, false, 0.48);
    addWord(this.nameEl, EXPERIENCE_CONFIG.messageName, true, 0.72);
    this.measureLetterCenters();
  }

  public measureLetterCenters(): void {
    for (const letter of this.letters) {
      const rect = letter.el.getBoundingClientRect();
      letter.centerX = rect.left + rect.width * 0.5;
      letter.centerY = rect.top + rect.height * 0.5;
    }
  }

  public async refreshAfterFontsReady(): Promise<void> {
    if ('fonts' in document) {
      try {
        await document.fonts.ready;
      } catch {
        return;
      }
      this.measureLetterCenters();
    }
  }

  /** Launches crisp petal-to-letter sparks and unveils the vectorized typography organically */
  public emergeFromPetals(petalTips: THREE.Vector3[], camera: THREE.PerspectiveCamera): void {
    if (this.active) return;
    this.active = true;
    this.emergeTime = 0;
    this.measureLetterCenters();
    this.containerEl?.setAttribute('aria-hidden', 'false');
    this.containerEl?.classList.add('revealed');

    const camDir = new THREE.Vector3();
    camera.getWorldDirection(camDir);
    this.textPlane.setFromNormalAndCoplanarPoint(camDir.negate(), new THREE.Vector3(0, 1.3, 0.35));

    const fallback = new THREE.Vector3(0, 0.25, 0);
    const hit = new THREE.Vector3();
    const ndc = new THREE.Vector2();

    for (let i = 0; i < this.sparks.length; i++) {
      const sp = this.sparks[i];
      const tip = petalTips.length > 0 ? petalTips[i % petalTips.length] : fallback;
      sp.start.copy(tip);

      // Map each spark directly to the real screen position of its target vector letter!
      const letter = this.letters[sp.letterIndex];
      if (letter) {
        ndc.set(
          (letter.centerX / Math.max(window.innerWidth, 1)) * 2 - 1,
          -(letter.centerY / Math.max(window.innerHeight, 1)) * 2 + 1
        );
        this.raycaster.setFromCamera(ndc, camera);
        if (this.raycaster.ray.intersectPlane(this.textPlane, hit)) {
          sp.targetWorld.copy(hit);
        }
      }

      const swirlAngle = (i / this.sparks.length) * Math.PI * 3.0;
      const swirlRadius = 0.22 + Math.random() * 0.28;
      sp.control.set(
        (sp.start.x + sp.targetWorld.x) * 0.5 + Math.cos(swirlAngle) * swirlRadius,
        (sp.start.y + sp.targetWorld.y) * 0.5 + 0.12,
        (sp.start.z + sp.targetWorld.z) * 0.5 + Math.sin(swirlAngle) * swirlRadius * 0.6 + 0.22
      );
      sp.currentWorld.copy(sp.start);
    }
  }

  public triggerRipple(clientX: number): void {
    if (!this.active) return;
    this.pulseWaveTime = 0;
    this.pulseOriginNormX = THREE.MathUtils.clamp(clientX / Math.max(window.innerWidth, 1), 0, 1);
  }

  public setFingerScreen(clientX: number, clientY: number, isActive: boolean): void {
    this.fingerClientX = clientX;
    this.fingerClientY = clientY;
    this.fingerActive = isActive;
  }

  public setInteractiveSway(nx: number, ny: number): void {
    this.targetSwayX = nx;
    this.targetSwayY = ny;
  }

  public reset(): void {
    this.active = false;
    this.emergeTime = 0;
    this.swayX = 0;
    this.swayY = 0;
    this.targetSwayX = 0;
    this.targetSwayY = 0;
    this.pulseWaveTime = -10;
    this.fingerActive = false;

    this.containerEl?.classList.remove('revealed');
    this.containerEl?.setAttribute('aria-hidden', 'true');
    if (this.containerEl) {
      this.containerEl.style.transform = '';
    }

    for (const l of this.letters) {
      l.reveal = 0;
      l.currentGlow = 0;
      l.el.style.opacity = '';
      l.el.style.transform = '';
      l.el.style.color = '';
      l.el.style.textShadow = '';
    }

    this.sparkAlphas.fill(0);
    (this.sparkGeometry.attributes.aAlpha as THREE.BufferAttribute).needsUpdate = true;
  }

  public update(dt: number, elapsed: number): void {
    if (!this.active) return;

    this.emergeTime += dt;
    if (this.pulseWaveTime >= 0 && this.pulseWaveTime < 2.0) {
      this.pulseWaveTime += dt;
    }

    const swayLerp = 1 - Math.exp(-4.2 * dt);
    this.swayX += (this.targetSwayX - this.swayX) * swayLerp;
    this.swayY += (this.targetSwayY - this.swayY) * swayLerp;

    // Fluid 3D perspective parallax + gentle floating motion synced to the rose
    if (this.containerEl) {
      const floatX = Math.sin(elapsed * 0.78) * 3.2 + this.swayX * 14;
      const floatY = Math.cos(elapsed * 0.92) * 2.6 - this.swayY * 9;
      const rotY = this.swayX * 11;
      const rotX = this.swayY * 7;
      this.containerEl.style.transform = `translate3d(calc(-50% + ${floatX.toFixed(2)}px), ${floatY.toFixed(2)}px, 0) perspective(880px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg)`;
    }

    // Update each razor-sharp vector character (organic emerge + finger-light illumination + tap ripple)
    const fingerIntensity = this.sharedUniforms.uFingerIntensity.value;
    const glowLerp = 1 - Math.exp(-10.0 * dt);
    const w = Math.max(window.innerWidth, 1);

    for (let i = 0; i < this.letters.length; i++) {
      const l = this.letters[i];
      const rawT = THREE.MathUtils.clamp((this.emergeTime - l.delay) / 0.78, 0, 1);
      // Smooth cubic out
      l.reveal = 1 - Math.pow(1 - rawT, 3);

      // Measure real distance from her finger to this individual vector character
      let fingerProximity = 0;
      if (this.fingerActive || fingerIntensity > 0.15) {
        const dx = this.fingerClientX - l.centerX;
        const dy = this.fingerClientY - l.centerY;
        const dist = Math.hypot(dx, dy);
        fingerProximity = Math.exp(-(dist * dist) / (155 * 155)) * Math.min(fingerIntensity, 1.0);
      }

      // Red neon pulse wave sweeping outward from tap X
      let ripple = 0;
      if (this.pulseWaveTime >= 0 && this.pulseWaveTime < 1.5) {
        const normX = l.centerX / w;
        const waveFront = this.pulseWaveTime * 1.35;
        const dWave = Math.abs(Math.abs(normX - this.pulseOriginNormX) - waveFront * 0.65);
        ripple = Math.exp(-dWave * dWave * 55) * Math.max(0, 1 - this.pulseWaveTime / 1.35);
      }

      const targetGlow = Math.min(1.0, fingerProximity * 1.1 + ripple * 0.95);
      l.currentGlow += (targetGlow - l.currentGlow) * glowLerp;

      // Subtle living micro-float per letter so typography breathes organically
      const breathY = Math.sin(elapsed * 1.55 + l.wavePhase) * 1.6 * l.reveal;
      const emergeY = (1 - l.reveal) * 18;
      const liftY = -l.currentGlow * 3.4;
      const scale = 0.93 + 0.07 * l.reveal + l.currentGlow * 0.045;

      l.el.style.opacity = `${(l.reveal * (l.isName ? 0.96 : 0.84)).toFixed(3)}`;
      l.el.style.transform = `translate3d(0, ${(emergeY + breathY + liftY).toFixed(2)}px, 0) scale(${scale.toFixed(3)})`;

      // Crisp dark-red neon accent glow (punchy crimson, never blurry white!)
      const g = l.currentGlow;
      if (l.isName) {
        const r = Math.round(255);
        const gr = Math.round(212 - g * 125);
        const b = Math.round(220 - g * 115);
        l.el.style.color = `rgb(${r}, ${gr}, ${b})`;
        const tightBlur = (6 + g * 8).toFixed(1);
        const redAlpha = (0.45 + g * 0.5).toFixed(2);
        l.el.style.textShadow = `0 0 ${tightBlur}px rgba(255, 14, 46, ${redAlpha}), 0 0 18px rgba(190, 0, 28, ${(0.28 + g * 0.36).toFixed(2)})`;
      } else {
        const r = Math.round(255);
        const gr = Math.round(186 - g * 90);
        const b = Math.round(198 - g * 95);
        l.el.style.color = `rgb(${r}, ${gr}, ${b})`;
        const redAlpha = (0.35 + g * 0.5).toFixed(2);
        l.el.style.textShadow = `0 0 ${(5 + g * 6).toFixed(1)}px rgba(255, 14, 46, ${redAlpha})`;
      }
    }

    // Update petal-to-letter arrival sparks (fade cleanly out once text materializes)
    let anyActive = false;
    for (let i = 0; i < this.sparks.length; i++) {
      const sp = this.sparks[i];
      const localT = (this.emergeTime - sp.delay) / sp.duration;

      if (localT <= 0 || localT >= 1.05) {
        this.sparkAlphas[i] = 0;
        continue;
      }

      anyActive = true;
      const t = Math.min(localT, 1);
      const ease = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      const inv = 1 - ease;

      sp.currentWorld.set(
        inv * inv * sp.start.x + 2 * inv * ease * sp.control.x + ease * ease * sp.targetWorld.x,
        inv * inv * sp.start.y + 2 * inv * ease * sp.control.y + ease * ease * sp.targetWorld.y,
        inv * inv * sp.start.z + 2 * inv * ease * sp.control.z + ease * ease * sp.targetWorld.z
      );

      this.sparkAlphas[i] = Math.sin(t * Math.PI) * 0.85;
      this.sparkPositions[i * 3] = sp.currentWorld.x;
      this.sparkPositions[i * 3 + 1] = sp.currentWorld.y;
      this.sparkPositions[i * 3 + 2] = sp.currentWorld.z;
    }

    if (anyActive || this.emergeTime < 2.8) {
      (this.sparkGeometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;
      (this.sparkGeometry.attributes.aAlpha as THREE.BufferAttribute).needsUpdate = true;
    }
  }
}
