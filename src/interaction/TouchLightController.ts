import * as THREE from 'three';
import { EXPERIENCE_CONFIG } from '../config/experience';
import { NeonGlassUniforms } from '../scene/NeonGlassShader';

export interface TouchControllerCallbacks {
  onPhaseAdvance: (newPhase: number, touchWorldPos: THREE.Vector3, clientX: number) => void;
  onPulseTap: (touchWorldPos: THREE.Vector3, ndcY: number, clientX: number) => void;
  onFingerMove: (
    ndcX: number,
    ndcY: number,
    deltaX: number,
    deltaY: number,
    isDragging: boolean,
    clientX: number,
    clientY: number,
    isPointerActive: boolean
  ) => void;
  onSecretReveal: () => void;
  getCoreScreenNdc: () => THREE.Vector3;
}

export class TouchLightController {
  public phase = 0;
  public holdCharge = 0;
  public isSecretOpen = false;

  private pointerActive = false;
  private activePointerId: number | null = null;
  private lastClientX = 0;
  private lastClientY = 0;
  private totalDragDist = 0;
  private lastPhaseAdvanceTime = -10;
  private holdDuration = 0;
  private holdingCore = false;

  private readonly ndc = new THREE.Vector2(0, 0);
  private readonly targetLightPos = new THREE.Vector3(0, 0.45, 1.5);
  private readonly currentLightPos = new THREE.Vector3(0, 0.45, 1.5);
  private targetLightIntensity = 0;
  private currentLightIntensity = 0;
  private lingerTimer = 0;

  // Radial neon shockwave state
  private pulseRadius = 10;
  private pulseStrength = 0;

  private readonly raycaster = new THREE.Raycaster();
  private readonly lightPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -0.95);
  private readonly hitPoint = new THREE.Vector3();

  private readonly holdRingEl: HTMLElement | null;
  private readonly holdProgressEl: SVGCircleElement | null;
  private readonly ringCircumference = 2 * Math.PI * 28;

  constructor(
    private readonly domElement: HTMLElement,
    private readonly camera: THREE.PerspectiveCamera,
    private readonly sharedUniforms: NeonGlassUniforms,
    private readonly callbacks: TouchControllerCallbacks
  ) {
    this.holdRingEl = document.getElementById('hold-ring');
    this.holdProgressEl = document.getElementById('hold-progress') as SVGCircleElement | null;

    this.domElement.addEventListener('pointerdown', this.handlePointerDown, { passive: false });
    window.addEventListener('pointermove', this.handlePointerMove, { passive: true });
    window.addEventListener('pointerup', this.handlePointerUp, { passive: true });
    window.addEventListener('pointercancel', this.handlePointerUp, { passive: true });
  }

  public closeSecret(): void {
    this.isSecretOpen = false;
    this.holdDuration = 0;
    this.holdCharge = 0;
    this.holdingCore = false;
    this.updateHoldRingVisual(0, 0, 0, false);
  }

  public reset(): void {
    this.phase = 0;
    this.holdCharge = 0;
    this.isSecretOpen = false;
    this.pointerActive = false;
    this.activePointerId = null;
    this.totalDragDist = 0;
    this.lastPhaseAdvanceTime = -10;
    this.holdDuration = 0;
    this.holdingCore = false;
    this.targetLightIntensity = 0;
    this.lingerTimer = 0;
    this.pulseStrength = 0;
    this.pulseRadius = 10;
    this.sharedUniforms.uPulseStrength.value = 0;
    this.sharedUniforms.uHoldCharge.value = 0;
    this.updateHoldRingVisual(0, 0, 0, false);
  }

  private screenToLightWorld(clientX: number, clientY: number): THREE.Vector3 {
    const rect = this.domElement.getBoundingClientRect();
    this.ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;

    // Orient virtual light plane cleanly toward the camera slightly in front of the rose
    const camDir = new THREE.Vector3();
    this.camera.getWorldDirection(camDir);
    this.lightPlane.setFromNormalAndCoplanarPoint(camDir.negate(), new THREE.Vector3(0, 0.25, 0.92));

    this.raycaster.setFromCamera(this.ndc, this.camera);
    if (this.raycaster.ray.intersectPlane(this.lightPlane, this.hitPoint)) {
      return this.hitPoint.clone();
    }
    return new THREE.Vector3(this.ndc.x * 1.6, this.ndc.y * 1.9, 1.0);
  }

  private triggerPulseAt(worldPos: THREE.Vector3, strength = 1.0): void {
    this.sharedUniforms.uPulseOrigin.value.copy(worldPos);
    this.pulseRadius = 0.05;
    this.pulseStrength = strength;
  }

  private hapticTap(ms = 14): void {
    if ('vibrate' in navigator && typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate(ms);
      } catch {
        // Ignore on unsupported browsers
      }
    }
  }

  private readonly handlePointerDown = (e: PointerEvent): void => {
    if (this.isSecretOpen) return;
    if (this.activePointerId !== null) return;

    this.activePointerId = e.pointerId;
    this.pointerActive = true;
    this.lastClientX = e.clientX;
    this.lastClientY = e.clientY;
    this.totalDragDist = 0;
    this.holdDuration = 0;

    const worldPos = this.screenToLightWorld(e.clientX, e.clientY);
    this.targetLightPos.copy(worldPos);
    if (this.currentLightIntensity < 0.08) {
      // Snap cleanly on fresh ignite so light instantly appears right beneath her fingertip
      this.currentLightPos.copy(worldPos);
    }
    this.targetLightIntensity = 1.05;
    this.lingerTimer = 0.06;

    // Check if touching near the glowing rose core in Phase 3 for the secret message hold
    if (this.phase >= 3) {
      const coreNdc = this.callbacks.getCoreScreenNdc();
      const distToCore = Math.hypot(this.ndc.x - coreNdc.x, this.ndc.y - coreNdc.y);
      this.holdingCore = distToCore < 0.36;
    } else {
      this.holdingCore = false;
    }

    const nowSec = performance.now() * 0.001;
    const canAdvance =
      this.phase < 3 && nowSec - this.lastPhaseAdvanceTime >= EXPERIENCE_CONFIG.interaction.phaseCooldownSec;

    if (canAdvance) {
      this.phase += 1;
      this.lastPhaseAdvanceTime = nowSec;
      this.triggerPulseAt(worldPos, 1.0);
      this.hapticTap(this.phase === 3 ? 28 : 16);
      this.callbacks.onPhaseAdvance(this.phase, worldPos, e.clientX);
    } else {
      this.triggerPulseAt(worldPos, 0.78);
      this.hapticTap(10);
      this.callbacks.onPulseTap(worldPos, this.ndc.y, e.clientX);
    }

    this.callbacks.onFingerMove(this.ndc.x, this.ndc.y, 0, 0, false, e.clientX, e.clientY, true);
  };

  private readonly handlePointerMove = (e: PointerEvent): void => {
    if (this.isSecretOpen) return;
    if (!this.pointerActive || e.pointerId !== this.activePointerId) return;

    const dx = e.clientX - this.lastClientX;
    const dy = e.clientY - this.lastClientY;
    this.totalDragDist += Math.hypot(dx, dy);
    this.lastClientX = e.clientX;
    this.lastClientY = e.clientY;

    if (this.totalDragDist > 26) {
      this.holdingCore = false;
    }

    const worldPos = this.screenToLightWorld(e.clientX, e.clientY);
    this.targetLightPos.copy(worldPos);
    this.targetLightIntensity = 1.12;
    this.lingerTimer = 0.06;

    const normDeltaX = (dx / Math.max(window.innerWidth, 320)) * Math.PI * 1.45;
    const normDeltaY = (dy / Math.max(window.innerHeight, 320)) * Math.PI * 1.05;
    this.callbacks.onFingerMove(this.ndc.x, this.ndc.y, normDeltaX, normDeltaY, true, e.clientX, e.clientY, true);
  };

  private readonly handlePointerUp = (e: PointerEvent): void => {
    if (e.pointerId !== this.activePointerId) return;
    this.activePointerId = null;
    this.pointerActive = false;
    this.holdingCore = false;
    this.holdDuration = 0;
    this.updateHoldRingVisual(0, 0, 0, false);

    // Return tilt gently toward center once finger lifts
    this.callbacks.onFingerMove(0, 0, 0, 0, false, this.lastClientX, this.lastClientY, false);
  };

  private updateHoldRingVisual(x: number, y: number, progress: number, visible: boolean): void {
    if (!this.holdRingEl || !this.holdProgressEl) return;
    if (!visible) {
      this.holdRingEl.classList.remove('active');
      this.holdProgressEl.style.strokeDashoffset = `${this.ringCircumference}`;
      return;
    }
    this.holdRingEl.style.left = `${x}px`;
    this.holdRingEl.style.top = `${y}px`;
    this.holdRingEl.classList.add('active');
    const offset = this.ringCircumference * (1 - THREE.MathUtils.clamp(progress, 0, 1));
    this.holdProgressEl.style.strokeDashoffset = `${offset}`;
  }

  public update(dt: number): void {
    // Ultra-responsive spring follow for 120 Hz zero-lag finger light feel
    const posLerp = 1 - Math.exp(-26.0 * dt);
    const intensityLerp = 1 - Math.exp(-(this.pointerActive ? 15.0 : 8.5) * dt);

    if (!this.pointerActive) {
      if (this.lingerTimer > 0) {
        this.lingerTimer -= dt;
      } else {
        // Fade completely to 0 once finger leaves the screen (no lingering tap halo)
        this.targetLightIntensity = 0.0;
      }
    }

    this.currentLightPos.lerp(this.targetLightPos, posLerp);
    this.currentLightIntensity += (this.targetLightIntensity - this.currentLightIntensity) * intensityLerp;
    if (!this.pointerActive && this.currentLightIntensity < 0.004) {
      this.currentLightIntensity = 0;
    }

    this.sharedUniforms.uFingerPos.value.copy(this.currentLightPos);
    this.sharedUniforms.uFingerIntensity.value = this.currentLightIntensity;

    // Expand neon pulse shockwave smoothly across the rose & living text
    if (this.pulseStrength > 0.002) {
      this.pulseRadius += dt * 3.85;
      this.pulseStrength *= Math.exp(-2.15 * dt);
    } else {
      this.pulseStrength = 0;
    }
    this.sharedUniforms.uPulseRadius.value = this.pulseRadius;
    this.sharedUniforms.uPulseStrength.value = this.pulseStrength;

    // Secret message hold progression (Phase 3+ on the rose's glowing heart)
    if (this.pointerActive && this.holdingCore && this.phase >= 3 && !this.isSecretOpen) {
      this.holdDuration += dt;
      const p = this.holdDuration / EXPERIENCE_CONFIG.interaction.secretHoldDurationSec;
      this.holdCharge = THREE.MathUtils.clamp(p, 0, 1);

      // Show charge ring only after a brief 0.18s dwell so normal taps never flash it
      if (this.holdDuration > 0.18) {
        const ringProg = (this.holdDuration - 0.18) / (EXPERIENCE_CONFIG.interaction.secretHoldDurationSec - 0.18);
        this.updateHoldRingVisual(this.lastClientX, this.lastClientY, ringProg, true);
      }

      if (this.holdCharge >= 1) {
        this.isSecretOpen = true;
        this.holdingCore = false;
        this.pointerActive = false;
        this.activePointerId = null;
        this.updateHoldRingVisual(0, 0, 0, false);
        this.hapticTap(32);
        this.callbacks.onSecretReveal();
      }
    } else {
      this.holdCharge *= Math.exp(-6.0 * dt);
    }

    this.sharedUniforms.uHoldCharge.value = this.holdCharge;
  }
}
