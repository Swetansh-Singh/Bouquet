import * as THREE from 'three';
import { EXPERIENCE_CONFIG } from '../config/experience';

export interface NeonGlassUniforms {
  [uniform: string]: THREE.IUniform<unknown>;
  uTime: THREE.IUniform<number>;
  uAwakeness: THREE.IUniform<number>;
  uBloomEnergy: THREE.IUniform<number>;
  uFingerPos: THREE.IUniform<THREE.Vector3>;
  uFingerIntensity: THREE.IUniform<number>;
  uFingerColor: THREE.IUniform<THREE.Color>;
  uCorePos: THREE.IUniform<THREE.Vector3>;
  uCoreIntensity: THREE.IUniform<number>;
  uPulseOrigin: THREE.IUniform<THREE.Vector3>;
  uPulseRadius: THREE.IUniform<number>;
  uPulseStrength: THREE.IUniform<number>;
  uObsidianColor: THREE.IUniform<THREE.Color>;
  uDeepGlassColor: THREE.IUniform<THREE.Color>;
  uEdgePrimary: THREE.IUniform<THREE.Color>;
  uEdgeSecondary: THREE.IUniform<THREE.Color>;
  uRimColor: THREE.IUniform<THREE.Color>;
  uEdgeWidth: THREE.IUniform<number>;
  uGrowProgress: THREE.IUniform<number>;
  uHoldCharge: THREE.IUniform<number>;
}

const VERTEX_SHADER = /* glsl */ `
  attribute vec3 aBarycentric;
  attribute vec3 aCreaseMask;
  attribute float aPetalHeight;

  uniform float uPulseRadius;
  uniform float uPulseStrength;
  uniform vec3 uPulseOrigin;

  varying vec3 vWorldPos;
  varying vec3 vBarycentric;
  varying vec3 vCreaseMask;
  varying float vPetalHeight;
  varying float vPulseHit;

  void main() {
    vBarycentric = aBarycentric;
    vCreaseMask = aCreaseMask;
    vPetalHeight = aPetalHeight;

    vec4 worldPos4 = modelMatrix * vec4(position, 1.0);
    vec3 worldPos = worldPos4.xyz;

    // Subtle physical vertex micro-lift along neon pulse shockwave
    float distToPulse = length(worldPos - uPulseOrigin);
    float waveBand = exp(-pow((distToPulse - uPulseRadius) * 2.8, 2.0));
    float pulseHit = waveBand * uPulseStrength;
    vPulseHit = pulseHit;

    if (pulseHit > 0.001) {
      vec3 worldNormal = normalize(mat3(modelMatrix) * normal);
      worldPos += worldNormal * (pulseHit * 0.016 * (0.3 + 0.7 * aPetalHeight));
    }

    vWorldPos = worldPos;
    gl_Position = projectionMatrix * viewMatrix * vec4(worldPos, 1.0);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  precision highp float;

  uniform float uTime;
  uniform float uAwakeness;
  uniform float uBloomEnergy;
  uniform vec3 uFingerPos;
  uniform float uFingerIntensity;
  uniform vec3 uFingerColor;
  uniform vec3 uCorePos;
  uniform float uCoreIntensity;
  uniform vec3 uPulseOrigin;
  uniform float uPulseRadius;
  uniform float uPulseStrength;
  uniform vec3 uObsidianColor;
  uniform vec3 uDeepGlassColor;
  uniform vec3 uEdgePrimary;
  uniform vec3 uEdgeSecondary;
  uniform vec3 uRimColor;
  uniform float uEdgeWidth;
  uniform float uGrowProgress;
  uniform float uHoldCharge;
  uniform float uStemSiphon;
  uniform vec3 uSiphonRed;
  uniform float uFloorY;

  varying vec3 vWorldPos;
  varying vec3 vBarycentric;
  varying vec3 vCreaseMask;
  varying float vPetalHeight;
  varying float vPulseHit;

  void main() {
    // Crisp flat-shaded origami facet normal via screen-space derivatives
    vec3 dpdx = dFdx(vWorldPos);
    vec3 dpdy = dFdy(vWorldPos);
    vec3 N = normalize(cross(dpdx, dpdy));
    if (!gl_FrontFacing) {
      N = -N;
    }

    vec3 V = normalize(cameraPosition - vWorldPos);
    float NdotV = max(dot(N, V), 0.0);
    float fresnel = pow(1.0 - NdotV, 3.0);
    float sharpFresnel = pow(1.0 - NdotV, 5.5);

    // Subtle dark crimson heartbeat before Touch 1
    float heartbeat = 0.5 + 0.5 * sin(uTime * 2.0 - vPetalHeight * 2.4);
    heartbeat = pow(heartbeat, 3.2);

    // Progressive vertical reveal sweep along stem/leaves on Touch 1
    float growReveal = smoothstep(vPetalHeight - 0.14, vPetalHeight + 0.06, uGrowProgress * 1.18);

    // --- 1. Real-time Finger-as-Light-Source (deep punchy crimson-red, NEVER blown-out white) ---
    vec3 toFinger = uFingerPos - vWorldPos;
    float fingerDist = length(toFinger);
    vec3 Lf = toFinger / max(fingerDist, 0.0001);
    float fingerAtten = 1.0 / (1.0 + 0.52 * fingerDist * fingerDist);
    float fingerLit = clamp(uFingerIntensity * fingerAtten, 0.0, 1.15);

    float diffFinger = max(dot(N, Lf), 0.0);
    vec3 Hf = normalize(Lf + V);
    float specFinger = pow(max(dot(N, Hf), 0.0), 54.0);
    float sheenFinger = pow(max(dot(N, Hf), 0.0), 12.0);
    // Subtle dark-ruby internal scatter on thin petal edges
    float rubyScatter = pow(max(dot(-N, Lf), 0.0), 2.0) * 0.24;

    // --- 2. Internal Rose-Heart Ember Light ---
    vec3 toCore = uCorePos - vWorldPos;
    float coreDist = length(toCore);
    vec3 Lc = toCore / max(coreDist, 0.0001);
    float coreAtten = 1.0 / (1.0 + 1.25 * coreDist * coreDist);
    float coreDiff = max(dot(N, Lc), 0.0) * 0.65 + 0.35;
    float coreGlow = uCoreIntensity * coreAtten * coreDiff * (1.0 - vPetalHeight * 0.38);

    // --- 3. Sculptural Key/Rim Light (keeps origami planes readable in deep velvet red) ---
    vec3 keyDir = normalize(vec3(-0.38, 0.84, 0.62));
    vec3 Hk = normalize(keyDir + V);
    float keyDiff = max(dot(N, keyDir), 0.0) * 0.26 * uAwakeness;
    float keySpec = pow(max(dot(N, Hk), 0.0), 38.0) * 0.24 * uAwakeness;

    // --- 4. Solid Dark Smoked-Ruby Glass Facet Base ---
    vec3 glassBase = mix(uObsidianColor, uDeepGlassColor, 0.28 + 0.72 * vPetalHeight);
    vec3 color = glassBase * (0.2 + 0.8 * uAwakeness);

    // Rich crimson sculptural shading on facets
    color += uEdgePrimary * keyDiff * 0.52;
    color += uEdgeSecondary * keySpec * 0.62;

    // Deep glowing ember inside the cupped rose center
    color += uEdgePrimary * coreGlow * 0.48;

    // Finger light casts rich saturated red gleam across the dark faceted glass
    color += uEdgePrimary * (diffFinger * 0.42 + rubyScatter) * fingerLit;
    color += mix(uFingerColor, uEdgeSecondary, 0.5) * (specFinger * 0.72 + sheenFinger * 0.14) * fingerLit;

    // High-contrast deep crimson glass Fresnel silhouette rim
    float rimPower = (0.06 * heartbeat + 0.28 * uAwakeness + 0.14 * uBloomEnergy + fingerLit * 0.32);
    color += uRimColor * fresnel * rimPower * growReveal;
    color += uEdgeSecondary * sharpFresnel * (0.15 * uAwakeness + fingerLit * 0.28) * growReveal;

    // --- 5. Razor-Sharp Anti-Aliased Neon Red Origami Creases & Rims ---
    vec3 dBary = fwidth(vBarycentric);
    vec3 widthPerEdge = dBary * (uEdgeWidth * (0.95 + 0.22 * fingerLit + 0.35 * vPulseHit));
    vec3 edgeFactor = smoothstep(vec3(0.0), widthPerEdge, vBarycentric);
    vec3 rawLines = (vec3(1.0) - edgeFactor) * step(0.05, vCreaseMask) * vCreaseMask;
    float edgeLine = max(rawLines.x, max(rawLines.y, rawLines.z));

    // Tight minimal halo right against the fold (no washout)
    vec3 haloFactor = smoothstep(vec3(0.0), widthPerEdge * 2.8, vBarycentric);
    vec3 rawHalos = (vec3(1.0) - haloFactor) * step(0.05, vCreaseMask) * vCreaseMask;
    float edgeHalo = max(rawHalos.x, max(rawHalos.y, rawHalos.z));

    // Pure punchy crimson-to-scarlet red gradient (strictly NO white-out!)
    vec3 neonEdgeColor = mix(uEdgePrimary, uEdgeSecondary, smoothstep(0.2, 0.95, vPetalHeight));
    float edgeBoost = clamp(fingerLit * 0.42 + vPulseHit * 0.65 + uHoldCharge * 0.48, 0.0, 0.85);
    neonEdgeColor = mix(neonEdgeColor, vec3(1.0, 0.16, 0.26), edgeBoost);

    float baseEdgeVis = mix(0.14 + 0.18 * heartbeat, 0.78 + 0.18 * uBloomEnergy, uAwakeness);
    float totalEdgeIntensity = clamp(baseEdgeVis + fingerLit * 0.45 + vPulseHit * 0.68 + uHoldCharge * 0.45, 0.0, 1.42) * growReveal;

    color += neonEdgeColor * edgeLine * totalEdgeIntensity * 0.92;
    color += uEdgePrimary * edgeHalo * totalEdgeIntensity * 0.08;

    // --- 6. Deep Red Touch Pulse Shockwave ---
    float shockDist = length(vWorldPos - uPulseOrigin);
    float shockRing = exp(-pow((shockDist - uPulseRadius) * 5.4, 2.0)) * uPulseStrength;
    color += uEdgeSecondary * shockRing * (0.18 + 0.58 * edgeLine + 0.32 * fresnel) * growReveal;

    // Hold-charge crimson pulse radiating from heart when unlocking secret message
    if (uHoldCharge > 0.001) {
      float coreProximity = exp(-coreDist * 1.8);
      color += uEdgeSecondary * coreProximity * uHoldCharge * 0.55;
    }

    // Darken unrevealed portions cleanly instead of making petals see-through
    color *= mix(0.08, 1.0, growReveal);

    // --- 7. Stem Rejuvenation: Red pulses sucked up from split roots -> transmuting into green stem ---
    if (uStemSiphon > 0.5) {
      // Uses rotation-invariant stem height (0.0 at outer split roots -> 1.0 at rose receptacle)
      float hStem = vPetalHeight;
      float toGreen = smoothstep(0.12, 0.56, hStem);

      // Continuous upward pulses rising from the split red roots up into the green stem
      float flowCoord1 = fract(hStem * 1.45 - uTime * 0.44);
      float flowCoord2 = fract(hStem * 2.15 - uTime * 0.68 + 0.47);
      float siphonWave1 = exp(-pow((flowCoord1 - 0.5) * 7.2, 2.0));
      float siphonWave2 = exp(-pow((flowCoord2 - 0.5) * 8.8, 2.0)) * 0.55;
      float activePulse = (siphonWave1 + siphonWave2) * (0.28 + 0.72 * uAwakeness + uPulseStrength * 0.6);

      // Lower split roots & stem base glow deep punchy red, smoothly turning emerald-green upward
      vec3 redBase = mix(vec3(0.05, 0.004, 0.01), uSiphonRed, edgeLine * 0.88 + fresnel * 0.28);
      color = mix(redBase, color, toGreen);

      // Traveling energy pulse shifts from vivid crimson-red at roots -> neon emerald-green up the stem
      vec3 pulseColor = mix(uSiphonRed, uEdgeSecondary, toGreen);
      color += pulseColor * activePulse * (0.18 + 0.88 * edgeLine + 0.3 * fresnel) * growReveal;

      // Tiny crisp red capillary vein accents wrapping only around the lower stem base
      float bottomMask = (1.0 - smoothstep(0.06, 0.3, hStem)) * smoothstep(0.02, 0.06, hStem);
      float ang = atan(vWorldPos.z, vWorldPos.x);
      float veinPattern = abs(sin(ang * 9.0 + hStem * 24.0 + sin(hStem * 38.0) * 0.6));
      float tinyRedVeins = smoothstep(0.92, 0.995, veinPattern) * bottomMask;
      float veinPulse = 0.55 + 0.45 * sin(uTime * 3.8 - hStem * 20.0);
      color += uSiphonRed * tinyRedVeins * (0.75 + 0.5 * veinPulse + uPulseStrength * 0.45) * (0.2 + 0.8 * uAwakeness);
    }

    // Keep neon edges punchy and richly saturated (prevent blowing out to harsh white)
    vec3 maxSat = max(max(uEdgeSecondary, uStemSiphon > 0.5 ? uSiphonRed : vec3(0.0)) * 1.12, vec3(0.26));
    color = min(color, maxSat);

    gl_FragColor = vec4(color, 1.0);
  }
`;

export function createSharedNeonUniforms(): NeonGlassUniforms {
  const c = EXPERIENCE_CONFIG.colors;
  return {
    uTime: { value: 0 },
    uAwakeness: { value: 0 },
    uBloomEnergy: { value: 0 },
    uFingerPos: { value: new THREE.Vector3(0, 0.6, 2.2) },
    uFingerIntensity: { value: 0 },
    uFingerColor: { value: new THREE.Color(c.fingerLight) },
    uCorePos: { value: new THREE.Vector3(0, 0.42, 0) },
    uCoreIntensity: { value: 0.14 },
    uPulseOrigin: { value: new THREE.Vector3(0, 0, 0) },
    uPulseRadius: { value: 10 },
    uPulseStrength: { value: 0 },
    uObsidianColor: { value: new THREE.Color(c.obsidian) },
    uDeepGlassColor: { value: new THREE.Color(c.deepGlass) },
    uEdgePrimary: { value: new THREE.Color(c.neonCrimson) },
    uEdgeSecondary: { value: new THREE.Color(c.neonRose) },
    uRimColor: { value: new THREE.Color(c.neonRimRed) },
    uEdgeWidth: { value: 1.08 },
    uGrowProgress: { value: 1.0 },
    uHoldCharge: { value: 0 },
  };
}

export function createNeonGlassMaterial(
  sharedUniforms: NeonGlassUniforms,
  overrides?: {
    obsidianColor?: number;
    deepGlassColor?: number;
    edgePrimary?: number;
    edgeSecondary?: number;
    rimColor?: number;
    edgeWidth?: number;
    useIndependentGrow?: boolean;
    stemSiphon?: boolean;
  }
): THREE.ShaderMaterial {
  const uniforms: Record<string, THREE.IUniform<unknown>> = {
    ...sharedUniforms,
    uStemSiphon: { value: overrides?.stemSiphon ? 1.0 : 0.0 },
    uSiphonRed: { value: new THREE.Color(EXPERIENCE_CONFIG.colors.neonRose) },
    uFloorY: { value: -2.04 },
  };

  if (overrides?.obsidianColor !== undefined) {
    uniforms.uObsidianColor = { value: new THREE.Color(overrides.obsidianColor) };
  }
  if (overrides?.deepGlassColor !== undefined) {
    uniforms.uDeepGlassColor = { value: new THREE.Color(overrides.deepGlassColor) };
  }
  if (overrides?.edgePrimary !== undefined) {
    uniforms.uEdgePrimary = { value: new THREE.Color(overrides.edgePrimary) };
  }
  if (overrides?.edgeSecondary !== undefined) {
    uniforms.uEdgeSecondary = { value: new THREE.Color(overrides.edgeSecondary) };
  }
  if (overrides?.rimColor !== undefined) {
    uniforms.uRimColor = { value: new THREE.Color(overrides.rimColor) };
  }
  if (overrides?.edgeWidth !== undefined) {
    uniforms.uEdgeWidth = { value: overrides.edgeWidth };
  }
  if (overrides?.useIndependentGrow) {
    uniforms.uGrowProgress = { value: 0.0 };
  }

  return new THREE.ShaderMaterial({
    uniforms,
    vertexShader: VERTEX_SHADER,
    fragmentShader: FRAGMENT_SHADER,
    side: THREE.DoubleSide,
    transparent: false,
    depthWrite: true,
  });
}
