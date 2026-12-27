import './style.css';
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { EXPERIENCE_CONFIG } from './config/experience';
import { createSharedNeonUniforms } from './scene/NeonGlassShader';
import { OrigamiRose } from './scene/RoseGeometry';
import { LivingText } from './scene/LivingText';
import { ParticleField } from './scene/Particles';
import { SynthChimes } from './audio/SynthChimes';
import { TouchLightController } from './interaction/TouchLightController';

function bootstrap(): void {
  const canvas = document.getElementById('scene') as HTMLCanvasElement;
  const promptEl = document.getElementById('prompt');
  const promptTextEl = promptEl?.querySelector('.prompt-text');
  const phaseDotsEl = document.getElementById('phase-dots');
  const phaseDiamonds = Array.from(document.querySelectorAll<HTMLElement>('.phase-diamond'));
  const audioToggleEl = document.getElementById('audio-toggle');
  const resetToggleEl = document.getElementById('reset-toggle');
  const secretVeilEl = document.getElementById('secret-veil');
  const secretTextEl = document.getElementById('secret-text');

  if (secretTextEl) {
    secretTextEl.textContent = EXPERIENCE_CONFIG.secretMessage;
  }

  // --- High-DPI Crisp 120 Hz Renderer ---
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'high-performance',
    alpha: false,
    stencil: false,
  });
  renderer.setClearColor(EXPERIENCE_CONFIG.colors.background, 1);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.96;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  let currentDpr = Math.min(window.devicePixelRatio || 1, EXPERIENCE_CONFIG.interaction.maxDpr);
  renderer.setPixelRatio(currentDpr);
  renderer.setSize(window.innerWidth, window.innerHeight, false);

  // --- Scene & Camera ---
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(EXPERIENCE_CONFIG.colors.background);
  scene.fog = new THREE.FogExp2(EXPERIENCE_CONFIG.colors.background, 0.048);

  const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 40);
  camera.position.set(0, 0.08, 4.9);

  // --- 4x MSAA WebGL2 RenderTarget + Full-Res Ultra-Restrained Crisp Neon Bloom ---
  const renderTarget = new THREE.WebGLRenderTarget(
    Math.floor(window.innerWidth * currentDpr),
    Math.floor(window.innerHeight * currentDpr),
    {
      type: THREE.HalfFloatType,
      samples: 4,
    }
  );
  const composer = new EffectComposer(renderer, renderTarget);
  composer.setPixelRatio(currentDpr);
  composer.setSize(window.innerWidth, window.innerHeight);

  const renderPass = new RenderPass(scene, camera);
  composer.addPass(renderPass);

  const bloomPass = new UnrealBloomPass(
    new THREE.Vector2(window.innerWidth, window.innerHeight),
    0.16, // Subtle, punchy red neon accent — zero muddy haze
    0.16, // Razor-tight radius hugging origami creases
    0.96  // High luminance threshold so dark obsidian glass never washes out
  );
  composer.addPass(bloomPass);

  // --- Scene Actors ---
  const sharedUniforms = createSharedNeonUniforms();
  const rose = new OrigamiRose(sharedUniforms);
  const livingText = new LivingText(sharedUniforms);
  const particles = new ParticleField(sharedUniforms);
  const audio = new SynthChimes();

  scene.add(rose.root);
  scene.add(livingText.getSparkObject());
  scene.add(particles.group);

  particles.setPixelRatio(currentDpr);
  livingText.setPixelRatio(currentDpr);
  void livingText.refreshAfterFontsReady();

  // --- Camera framing choreography per phase ---
  const camPosCurrent = new THREE.Vector3(0, 0.08, 5.2);
  const camPosTarget = new THREE.Vector3(0, 0.08, 5.2);
  const camLookCurrent = new THREE.Vector3(0, 0.02, 0);
  const camLookTarget = new THREE.Vector3(0, 0.02, 0);

  let targetAwakeness = 0.0;
  let targetBloomEnergy = 0.0;
  let currentPhase = 0;
  let promptHideTimer = 0;

  function computeResponsiveDistance(baseZ: number): number {
    const aspect = window.innerWidth / Math.max(window.innerHeight, 1);
    if (aspect < 0.72) {
      return baseZ * Math.pow(0.72 / Math.max(aspect, 0.4), 0.62);
    }
    return baseZ;
  }

  function updateCameraTargetsForPhase(phase: number): void {
    const aspect = window.innerWidth / Math.max(window.innerHeight, 1);
    const portraitLift = aspect < 0.72 ? 0.14 : 0.0;

    if (phase === 0) {
      camPosTarget.set(0, -0.08, computeResponsiveDistance(5.45));
      camLookTarget.set(0, -0.42, 0);
    } else if (phase === 1) {
      camPosTarget.set(0, -0.14, computeResponsiveDistance(5.9));
      camLookTarget.set(0, -0.52, 0);
    } else if (phase === 2) {
      camPosTarget.set(0, 0.22, computeResponsiveDistance(5.65));
      camLookTarget.set(0, -0.34, 0);
    } else {
      camPosTarget.set(0, 0.24 + portraitLift, computeResponsiveDistance(6.1));
      camLookTarget.set(0, -0.12 + portraitLift * 0.4, 0);
    }
  }

  function updateHudForPhase(phase: number): void {
    phaseDiamonds.forEach((el) => {
      const idx = Number(el.dataset.phase || '0');
      el.classList.toggle('active', idx <= phase);
    });

    if (phase >= 1) {
      audioToggleEl?.classList.add('visible');
    }

    if (phase === 1 && promptTextEl && promptEl) {
      promptTextEl.textContent = EXPERIENCE_CONFIG.prompts.phase1;
      promptEl.classList.remove('hidden');
      promptHideTimer = 0;
    } else if (phase === 2 && promptTextEl && promptEl) {
      promptTextEl.textContent = EXPERIENCE_CONFIG.prompts.phase2;
      promptEl.classList.remove('hidden');
      promptHideTimer = 0;
    } else if (phase >= 3) {
      promptEl?.classList.add('hidden');
      phaseDotsEl?.classList.add('completed');
    }
  }

  // --- Touch & Finger-as-Light-Source Controller ---
  const controller = new TouchLightController(canvas, camera, sharedUniforms, {
    onPhaseAdvance: (newPhase, touchWorldPos, clientX) => {
      currentPhase = newPhase;
      rose.setPhase(newPhase);
      rose.triggerPulseExcite(newPhase === 2 ? 1.1 : 0.85);
      updateCameraTargetsForPhase(newPhase);
      updateHudForPhase(newPhase);

      if (newPhase === 1) {
        targetAwakeness = 0.86;
        targetBloomEnergy = 0.28;
        audio.playPhase1Awaken();
        particles.emitBurst(touchWorldPos, 32, 1.45);
        particles.emitBurst(new THREE.Vector3(0, 0.1, 0), 28, 1.2);
      } else if (newPhase === 2) {
        targetAwakeness = 1.0;
        targetBloomEnergy = 0.65;
        audio.playPhase2Bloom();
        particles.emitBurst(rose.coreWorldPos.clone(), 56, 1.95);
        particles.emitBurst(touchWorldPos, 24, 1.4);
      } else if (newPhase === 3) {
        targetAwakeness = 1.0;
        targetBloomEnergy = 0.92;
        audio.playPhase3Reveal();
        particles.emitBurst(rose.coreWorldPos.clone(), 68, 2.15);
        const tips = rose.getPetalTipWorldPositions();
        livingText.emergeFromPetals(tips, camera);
        livingText.triggerRipple(clientX);
      }
    },

    onPulseTap: (touchWorldPos, ndcY, clientX) => {
      rose.triggerPulseExcite(0.65);
      particles.emitBurst(touchWorldPos, 26, 1.35);
      livingText.triggerRipple(clientX);
      audio.playTapPulse(ndcY);
    },

    onFingerMove: (ndcX, ndcY, deltaYaw, deltaPitch, isDragging, clientX, clientY, isPointerActive) => {
      rose.setInteractiveTilt(ndcX, ndcY);
      livingText.setInteractiveSway(ndcX, ndcY);
      livingText.setFingerScreen(clientX, clientY, isPointerActive);
      if (isDragging) {
        rose.addUserRotation(deltaYaw);
        rose.addUserPitch(deltaPitch);
        if (currentPhase >= 1 && (Math.abs(deltaYaw) > 0.014 || Math.abs(deltaPitch) > 0.014)) {
          audio.playGlideSparkle(ndcX);
        }
      }
    },

    onSecretReveal: () => {
      audio.playSecretReveal();
      particles.emitBurst(rose.coreWorldPos.clone(), 46, 1.85);
      secretVeilEl?.classList.add('open');
      secretVeilEl?.setAttribute('aria-hidden', 'false');
    },

    getCoreScreenNdc: () => rose.getCoreScreenPosition(camera),
  });

  // Dismiss secret veil cleanly on tap anywhere
  secretVeilEl?.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    secretVeilEl.classList.remove('open');
    secretVeilEl.setAttribute('aria-hidden', 'true');
    controller.closeSecret();
  });

  // Audio mute button
  audioToggleEl?.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
  });
  audioToggleEl?.addEventListener('click', (e) => {
    e.stopPropagation();
    const muted = audio.toggleMute();
    audioToggleEl.classList.toggle('muted', muted);
  });

  // Reset button
  function resetExperience(): void {
    currentPhase = 0;
    targetAwakeness = 0.0;
    targetBloomEnergy = 0.0;
    promptHideTimer = 0;

    controller.reset();
    rose.reset();
    livingText.reset();
    audio.reset();
    updateCameraTargetsForPhase(0);

    phaseDiamonds.forEach((el) => el.classList.remove('active'));
    phaseDotsEl?.classList.remove('completed');
    audioToggleEl?.classList.remove('visible');
    secretVeilEl?.classList.remove('open');
    secretVeilEl?.setAttribute('aria-hidden', 'true');

    if (promptTextEl && promptEl) {
      promptTextEl.textContent = EXPERIENCE_CONFIG.prompts.idle;
      promptEl.classList.remove('hidden');
    }
  }

  resetToggleEl?.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
  });
  resetToggleEl?.addEventListener('click', (e) => {
    e.stopPropagation();
    resetExperience();
  });

  // Pause background synth hum whenever the tab or window is out of focus
  document.addEventListener('visibilitychange', () => {
    audio.setBackgroundPaused(document.hidden);
  });
  window.addEventListener('blur', () => {
    audio.setBackgroundPaused(true);
  });
  window.addEventListener('focus', () => {
    if (!document.hidden) {
      audio.setBackgroundPaused(false);
    }
  });
  window.addEventListener('pagehide', () => {
    audio.setBackgroundPaused(true);
  });
  window.addEventListener('pageshow', () => {
    if (!document.hidden) {
      audio.setBackgroundPaused(false);
    }
  });

  // --- Responsive Layout ---
  function handleResize(): void {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const aspect = w / Math.max(h, 1);

    camera.aspect = aspect;
    camera.updateProjectionMatrix();

    renderer.setPixelRatio(currentDpr);
    renderer.setSize(w, h, false);
    composer.setPixelRatio(currentDpr);
    composer.setSize(w, h);
    bloomPass.resolution.set(w, h);

    particles.setPixelRatio(currentDpr);
    livingText.setPixelRatio(currentDpr);
    livingText.measureLetterCenters();
    updateCameraTargetsForPhase(currentPhase);
  }

  window.addEventListener('resize', handleResize);
  handleResize();
  camPosCurrent.copy(camPosTarget);
  camLookCurrent.copy(camLookTarget);

  // --- 120 Hz Refresh-Rate-Independent Main Loop + Adaptive DPR Guard ---
  let prevTimeMs = performance.now();
  let elapsed = 0;
  let frameTimeAccum = 0;
  let frameSampleCount = 0;

  function animate(nowMs: number): void {
    requestAnimationFrame(animate);

    const rawDtMs = nowMs - prevTimeMs;
    prevTimeMs = nowMs;

    const dt = Math.min(Math.max(rawDtMs * 0.001, 0.001), 0.05);
    elapsed += dt;

    // Adaptive DPR safety valve for sustained 120 Hz mobile smoothness
    frameTimeAccum += rawDtMs;
    frameSampleCount++;
    if (frameSampleCount >= 90) {
      const avgMs = frameTimeAccum / frameSampleCount;
      if (avgMs > 12.5 && currentDpr > EXPERIENCE_CONFIG.interaction.minDpr) {
        currentDpr = Math.max(EXPERIENCE_CONFIG.interaction.minDpr, currentDpr - 0.2);
        renderer.setPixelRatio(currentDpr);
        composer.setPixelRatio(currentDpr);
        particles.setPixelRatio(currentDpr);
        livingText.setPixelRatio(currentDpr);
      }
      frameTimeAccum = 0;
      frameSampleCount = 0;
    }

    sharedUniforms.uTime.value = elapsed;
    const energyLerp = 1 - Math.exp(-2.2 * dt);
    sharedUniforms.uAwakeness.value += (targetAwakeness - sharedUniforms.uAwakeness.value) * energyLerp;
    sharedUniforms.uBloomEnergy.value += (targetBloomEnergy - sharedUniforms.uBloomEnergy.value) * energyLerp;

    if (currentPhase === 1 || currentPhase === 2) {
      promptHideTimer += dt;
      if (promptHideTimer > 4.2) {
        promptEl?.classList.add('hidden');
      }
    }

    controller.update(dt);
    rose.update(dt, elapsed, controller.holdCharge);
    particles.update(dt, elapsed, camera);
    livingText.update(dt, elapsed);

    const camLerp = 1 - Math.exp(-2.4 * dt);
    camPosCurrent.lerp(camPosTarget, camLerp);
    camLookCurrent.lerp(camLookTarget, camLerp);

    camera.position.set(
      camPosCurrent.x + Math.sin(elapsed * 0.42) * 0.05,
      camPosCurrent.y + Math.cos(elapsed * 0.36) * 0.035,
      camPosCurrent.z
    );
    camera.lookAt(camLookCurrent);

    // Keep bloom ultra-subtle and razor-clean — never washes out the dark crimson petals
    const pulseBoost = sharedUniforms.uPulseStrength.value * 0.06;
    bloomPass.strength = 0.13 + sharedUniforms.uBloomEnergy.value * 0.05 + pulseBoost;

    composer.render();
  }

  requestAnimationFrame(animate);
}

bootstrap();
