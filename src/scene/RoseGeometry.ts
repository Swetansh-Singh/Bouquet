import * as THREE from 'three';
import { EXPERIENCE_CONFIG } from '../config/experience';
import { createNeonGlassMaterial, NeonGlassUniforms } from './NeonGlassShader';

interface PetalUnit {
  pivot: THREE.Group;
  tipLocal: THREE.Vector3;
  tier: number;
  spiralIndex: number;
  closedTilt: number;
  awakenTilt: number;
  bloomTilt: number;
  radianceTilt: number;
  currentTilt: number;
  staggerDelay: number;
  baseRoll: number;
  breathPhase: number;
}

interface SepalUnit {
  pivot: THREE.Group;
  closedTilt: number;
  openTilt: number;
  currentTilt: number;
  delay: number;
}

interface LeafUnit {
  pivot: THREE.Group;
  closedTilt: number;
  openTilt: number;
  currentTilt: number;
  closedScale: number;
  openScale: number;
  currentScale: number;
  delay: number;
}

interface OrigamiTriangle {
  a: THREE.Vector3;
  b: THREE.Vector3;
  c: THREE.Vector3;
  // Crease weight per edge: x = edge opposite vertex a (b-c), y = edge opposite b (a-c), z = edge opposite c (a-b)
  crease: [number, number, number];
  heights: [number, number, number];
}

function buildOrigamiBufferGeometry(triangles: OrigamiTriangle[]): THREE.BufferGeometry {
  const count = triangles.length * 3;
  const positions = new Float32Array(count * 3);
  const barycentrics = new Float32Array(count * 3);
  const creaseMasks = new Float32Array(count * 3);
  const petalHeights = new Float32Array(count);

  let pIdx = 0;
  let bIdx = 0;
  let cIdx = 0;
  let hIdx = 0;

  for (const tri of triangles) {
    const verts = [tri.a, tri.b, tri.c];
    for (let i = 0; i < 3; i++) {
      const v = verts[i];
      positions[pIdx++] = v.x;
      positions[pIdx++] = v.y;
      positions[pIdx++] = v.z;

      barycentrics[bIdx++] = i === 0 ? 1 : 0;
      barycentrics[bIdx++] = i === 1 ? 1 : 0;
      barycentrics[bIdx++] = i === 2 ? 1 : 0;

      creaseMasks[cIdx++] = tri.crease[0];
      creaseMasks[cIdx++] = tri.crease[1];
      creaseMasks[cIdx++] = tri.crease[2];

      petalHeights[hIdx++] = tri.heights[i];
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('aBarycentric', new THREE.BufferAttribute(barycentrics, 3));
  geo.setAttribute('aCreaseMask', new THREE.BufferAttribute(creaseMasks, 3));
  geo.setAttribute('aPetalHeight', new THREE.BufferAttribute(petalHeights, 1));
  geo.computeVertexNormals();
  return geo;
}

/**
 * Sculpted origami glass rose petal:
 * - Spine bows outward (+Z away from heart), wings cup smoothly inward (-Z hugging the bud)
 * - Upper crown curls gently outward into a classic pointed rose lip
 * - Crisp central origami crease & outer rim lines ONLY
 */
function createOrigamiPetalGeometry(
  width: number,
  height: number,
  cupDepth: number,
  tipRecurve: number
): THREE.BufferGeometry {
  const vBase = new THREE.Vector3(0, 0, 0);

  const vMidSpine = new THREE.Vector3(0, height * 0.42, cupDepth * 0.56);
  const vUpperSpine = new THREE.Vector3(0, height * 0.78, cupDepth * 0.4);
  const vTip = new THREE.Vector3(0, height * 1.02, cupDepth * 0.42 + tipRecurve);

  const vLowL = new THREE.Vector3(-width * 0.36, height * 0.25, -cupDepth * 0.16);
  const vLowR = new THREE.Vector3(width * 0.36, height * 0.25, -cupDepth * 0.16);

  const vMidL = new THREE.Vector3(-width * 0.56, height * 0.61, -cupDepth * 0.46);
  const vMidR = new THREE.Vector3(width * 0.56, height * 0.61, -cupDepth * 0.46);

  const vCrownL = new THREE.Vector3(-width * 0.36, height * 0.9, -cupDepth * 0.18 + tipRecurve * 0.55);
  const vCrownR = new THREE.Vector3(width * 0.36, height * 0.9, -cupDepth * 0.18 + tipRecurve * 0.55);

  const triangles: OrigamiTriangle[] = [
    {
      a: vBase,
      b: vLowL,
      c: vMidSpine,
      crease: [0.28, 0.58, 1.0],
      heights: [0.0, 0.25, 0.42],
    },
    {
      a: vBase,
      b: vMidSpine,
      c: vLowR,
      crease: [0.28, 1.0, 0.58],
      heights: [0.0, 0.42, 0.25],
    },
    {
      a: vLowL,
      b: vMidL,
      c: vMidSpine,
      crease: [0.3, 0.28, 1.0],
      heights: [0.25, 0.61, 0.42],
    },
    {
      a: vMidSpine,
      b: vMidL,
      c: vUpperSpine,
      crease: [0.34, 0.62, 0.3],
      heights: [0.42, 0.61, 0.78],
    },
    {
      a: vLowR,
      b: vMidSpine,
      c: vMidR,
      crease: [0.3, 1.0, 0.28],
      heights: [0.25, 0.42, 0.61],
    },
    {
      a: vMidSpine,
      b: vUpperSpine,
      c: vMidR,
      crease: [0.34, 0.3, 0.62],
      heights: [0.42, 0.78, 0.61],
    },
    {
      a: vMidL,
      b: vCrownL,
      c: vUpperSpine,
      crease: [0.38, 0.34, 1.0],
      heights: [0.61, 0.9, 0.78],
    },
    {
      a: vMidR,
      b: vUpperSpine,
      c: vCrownR,
      crease: [0.38, 1.0, 0.34],
      heights: [0.61, 0.78, 0.9],
    },
    {
      a: vUpperSpine,
      b: vCrownL,
      c: vTip,
      crease: [1.0, 0.65, 0.38],
      heights: [0.78, 0.9, 1.0],
    },
    {
      a: vUpperSpine,
      b: vTip,
      c: vCrownR,
      crease: [1.0, 0.38, 0.65],
      heights: [0.78, 1.0, 0.9],
    },
  ];

  return buildOrigamiBufferGeometry(triangles);
}

/** Sharp diamond-folded crystal calyx sepal */
function createOrigamiSepalGeometry(width: number, length: number): THREE.BufferGeometry {
  const vBase = new THREE.Vector3(0, 0, 0);
  const vRidge = new THREE.Vector3(0, length * 0.42, 0.055);
  const vL = new THREE.Vector3(-width * 0.5, length * 0.36, -0.03);
  const vR = new THREE.Vector3(width * 0.5, length * 0.36, -0.03);
  const vTip = new THREE.Vector3(0, length, 0.16);

  const triangles: OrigamiTriangle[] = [
    { a: vBase, b: vL, c: vRidge, crease: [0.4, 0.7, 1.0], heights: [0.0, 0.36, 0.42] },
    { a: vBase, b: vRidge, c: vR, crease: [0.4, 1.0, 0.7], heights: [0.0, 0.42, 0.36] },
    { a: vRidge, b: vL, c: vTip, crease: [1.0, 0.7, 0.4], heights: [0.42, 0.36, 1.0] },
    { a: vRidge, b: vTip, c: vR, crease: [1.0, 0.4, 0.7], heights: [0.42, 1.0, 0.36] },
  ];

  return buildOrigamiBufferGeometry(triangles);
}

/** Sleek origami crystal rose leaf */
function createOrigamiLeafGeometry(width: number, length: number): THREE.BufferGeometry {
  const vStem = new THREE.Vector3(0, 0, 0);
  const vMid1 = new THREE.Vector3(0, length * 0.38, -0.06);
  const vMid2 = new THREE.Vector3(0, length * 0.74, -0.02);
  const vTip = new THREE.Vector3(0, length, 0.09);

  const vL1 = new THREE.Vector3(-width * 0.46, length * 0.32, 0.06);
  const vR1 = new THREE.Vector3(width * 0.46, length * 0.32, 0.06);
  const vL2 = new THREE.Vector3(-width * 0.36, length * 0.68, 0.05);
  const vR2 = new THREE.Vector3(width * 0.36, length * 0.68, 0.05);

  const triangles: OrigamiTriangle[] = [
    { a: vStem, b: vL1, c: vMid1, crease: [0.34, 0.72, 1.0], heights: [0.0, 0.32, 0.38] },
    { a: vStem, b: vMid1, c: vR1, crease: [0.34, 1.0, 0.72], heights: [0.0, 0.38, 0.32] },
    { a: vMid1, b: vL1, c: vL2, crease: [1.0, 0.3, 0.34], heights: [0.38, 0.32, 0.68] },
    { a: vMid1, b: vL2, c: vMid2, crease: [0.35, 0.72, 0.3], heights: [0.38, 0.68, 0.74] },
    { a: vMid1, b: vR2, c: vR1, crease: [1.0, 0.34, 0.3], heights: [0.38, 0.68, 0.32] },
    { a: vMid1, b: vMid2, c: vR2, crease: [0.35, 0.3, 0.72], heights: [0.38, 0.74, 0.68] },
    { a: vMid2, b: vL2, c: vTip, crease: [1.0, 0.72, 0.35], heights: [0.74, 0.68, 1.0] },
    { a: vMid2, b: vTip, c: vR2, crease: [1.0, 0.35, 0.72], heights: [0.74, 1.0, 0.68] },
  ];

  return buildOrigamiBufferGeometry(triangles);
}

const FLOOR_BASE_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const FLOOR_BASE_FRAGMENT = /* glsl */ `
  precision highp float;

  uniform float uTime;
  uniform float uAwakeness;
  uniform float uPulseStrength;
  uniform vec3 uPrimary;

  varying vec2 vUv;

  void main() {
    vec2 p = (vUv - 0.5) * 2.0;
    float r = length(p);
    if (r >= 0.96) discard;

    float angle = atan(p.y, p.x);
    float octR = r * (0.96 + 0.04 * cos(angle * 8.0 + uTime * 0.28));

    // Soft dark-crimson floor glow strictly on the flat floor plane under the split roots
    float floorFade = exp(-r * r * 5.8) * 0.22 * smoothstep(0.96, 0.18, r);
    float w1 = max(fwidth(octR) * 1.4, 0.005);
    float outerRing = (1.0 - smoothstep(0.0, w1, abs(octR - 0.78))) * 0.42;
    float dash = smoothstep(-0.2, 0.4, sin(angle * 16.0 - uTime * 0.8));

    float energy = 0.08 + 0.52 * uAwakeness + uPulseStrength * 0.35;
    float intensity = (floorFade + outerRing * (0.35 + 0.65 * dash)) * energy;

    gl_FragColor = vec4(uPrimary, clamp(intensity, 0.0, 0.62));
  }
`;

const ROOT_VEIN_VERTEX = /* glsl */ `
  attribute float aDist;
  attribute float aBranch;

  varying float vDist;
  varying float vBranch;

  void main() {
    vDist = aDist;
    vBranch = aBranch;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const ROOT_VEIN_FRAGMENT = /* glsl */ `
  precision mediump float;

  uniform float uTime;
  uniform float uAwakeness;
  uniform float uPulseStrength;
  uniform vec3 uPrimary;

  varying float vDist;
  varying float vBranch;

  void main() {
    // Pulses travel INWARD (from vDist = 1.0 outer floor tip -> vDist = 0.0 stem split)
    float flow = fract(vDist * 1.55 + uTime * 0.62 + vBranch * 0.37);
    float pulse = exp(-pow((flow - 0.5) * 7.2, 2.0));

    // Tapering delicate red veins glow cleanly near the split and fade smoothly into the dark floor
    float tipFade = smoothstep(1.0, 0.14, vDist);
    float joinBoost = exp(-vDist * 3.4) * 0.42;
    float alpha = (0.18 + pulse * 0.82 + joinBoost) * tipFade * (0.14 + 0.86 * uAwakeness + uPulseStrength * 0.5);

    vec3 col = mix(uPrimary * 0.78, vec3(1.0, 0.14, 0.24), pulse * 0.72 + joinBoost * 0.35);
    gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.92));
  }
`;

/** Graceful S-curved hexagonal crystal stem ending cleanly at the split-root junction (0, -1.78, 0) */
function createOrigamiStemGeometry(): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.0, -1.78, 0.0),
    new THREE.Vector3(0.02, -1.35, -0.02),
    new THREE.Vector3(-0.05, -0.88, 0.03),
    new THREE.Vector3(0.03, -0.44, -0.01),
    new THREE.Vector3(0.0, -0.06, 0.0),
  ]);

  const segments = 18;
  const sides = 6;
  const rings: THREE.Vector3[][] = [];
  const heights: number[] = [];

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const center = curve.getPoint(t);
    const tangent = curve.getTangent(t).normalize();
    const up = Math.abs(tangent.y) < 0.99 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
    const side = new THREE.Vector3().crossVectors(tangent, up).normalize();
    const binorm = new THREE.Vector3().crossVectors(tangent, side).normalize();

    // Slight organic flare right where the stem splits into 6 root veins, and at the top receptacle
    const baseFlare = Math.pow(Math.max(0, 1 - t * 5.2), 2.0) * 0.024;
    const radius = 0.042 + baseFlare + Math.pow(t, 4.0) * 0.068;
    const ring: THREE.Vector3[] = [];
    for (let s = 0; s < sides; s++) {
      const ang = (s / sides) * Math.PI * 2;
      const pt = center
        .clone()
        .addScaledVector(side, Math.cos(ang) * radius)
        .addScaledVector(binorm, Math.sin(ang) * radius);
      ring.push(pt);
    }
    rings.push(ring);
    // Start stem height at 0.05 right where the sculpted split roots (0.0 -> 0.05) fuse in
    heights.push(0.05 + t * 0.95);
  }

  const triangles: OrigamiTriangle[] = [];
  for (let i = 0; i < segments; i++) {
    const r0 = rings[i];
    const r1 = rings[i + 1];
    const h0 = heights[i];
    const h1 = heights[i + 1];

    for (let s = 0; s < sides; s++) {
      const sn = (s + 1) % sides;
      triangles.push({
        a: r0[s],
        b: r0[sn],
        c: r1[s],
        crease: [0.0, 0.86, 0.1],
        heights: [h0, h0, h1],
      });
      triangles.push({
        a: r0[sn],
        b: r1[sn],
        c: r1[s],
        crease: [0.1, 0.0, 0.86],
        heights: [h0, h1, h1],
      });
    }
  }

  return buildOrigamiBufferGeometry(triangles);
}

/**
 * Physically splits the bottom of the stem into 6 sculpted tapering 3D origami root-veins
 * (with forked sub-roots) that flare smoothly outward along the floor — zero hard cutoff!
 */
function createSplitRootGeometry(): {
  geometry: THREE.BufferGeometry;
  floorVeinSeeds: Array<{ pos: THREE.Vector3; angle: number; dist: number; branch: number }>;
} {
  const triangles: OrigamiTriangle[] = [];
  const floorVeinSeeds: Array<{ pos: THREE.Vector3; angle: number; dist: number; branch: number }> = [];

  const pseudoRand = (seed: number) => {
    const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  };

  const addTaperingRoot = (
    points: THREE.Vector3[],
    startRadius: number,
    endRadius: number
  ) => {
    const curve = new THREE.CatmullRomCurve3(points);
    const steps = 9;
    const sides = 4; // Crisp diamond-faceted origami root tendril
    const rings: THREE.Vector3[][] = [];

    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const center = curve.getPoint(t);
      const tangent = curve.getTangent(t).normalize();
      const up = Math.abs(tangent.y) < 0.96 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
      const side = new THREE.Vector3().crossVectors(tangent, up).normalize();
      const binorm = new THREE.Vector3().crossVectors(tangent, side).normalize();

      const r = THREE.MathUtils.lerp(startRadius, endRadius, Math.pow(t, 0.78));
      const ring: THREE.Vector3[] = [];
      for (let s = 0; s < sides; s++) {
        const ang = (s / sides) * Math.PI * 2 + Math.PI * 0.25;
        ring.push(
          center
            .clone()
            .addScaledVector(side, Math.cos(ang) * r)
            .addScaledVector(binorm, Math.sin(ang) * r)
        );
      }
      rings.push(ring);
    }

    for (let i = 0; i < steps; i++) {
      const r0 = rings[i];
      const r1 = rings[i + 1];
      const h0 = 0.04 * (1 - i / steps);
      const h1 = 0.04 * (1 - (i + 1) / steps);
      for (let s = 0; s < sides; s++) {
        const sn = (s + 1) % sides;
        triangles.push({
          a: r0[s],
          b: r0[sn],
          c: r1[s],
          crease: [0.0, 0.92, 0.12],
          heights: [h0, h0, h1],
        });
        triangles.push({
          a: r0[sn],
          b: r1[sn],
          c: r1[s],
          crease: [0.12, 0.0, 0.92],
          heights: [h0, h1, h1],
        });
      }
    }
  };

  const floorLocalY = -1.8;
  const primaryCount = 6;

  for (let i = 0; i < primaryCount; i++) {
    const baseAng = (i / primaryCount) * Math.PI * 2 + (pseudoRand(i + 5) - 0.5) * 0.22;
    const midAng = baseAng + (pseudoRand(i + 17) - 0.5) * 0.34;
    const tipAng = midAng + (pseudoRand(i + 31) - 0.5) * 0.38;
    const reach = 0.38 + pseudoRand(i + 47) * 0.16;

    const p0 = new THREE.Vector3(Math.cos(baseAng) * 0.025, -1.62, Math.sin(baseAng) * 0.025);
    const p1 = new THREE.Vector3(Math.cos(baseAng) * 0.095, -1.76, Math.sin(baseAng) * 0.095);
    const p2 = new THREE.Vector3(Math.cos(midAng) * (reach * 0.58), floorLocalY + 0.008, Math.sin(midAng) * (reach * 0.58));
    const p3 = new THREE.Vector3(Math.cos(tipAng) * reach, floorLocalY, Math.sin(tipAng) * reach);

    addTaperingRoot([p0, p1, p2, p3], 0.032, 0.004);
    floorVeinSeeds.push({ pos: p3.clone(), angle: tipAng, dist: 0.28, branch: i / primaryCount });

    // Split a secondary 3D origami root fork midway off each primary root
    const forkSign = i % 2 === 0 ? 1 : -1;
    const fAng1 = midAng + forkSign * (0.42 + pseudoRand(i + 61) * 0.2);
    const fAng2 = fAng1 + forkSign * 0.22;
    const fReach = reach + 0.14;
    const fp1 = new THREE.Vector3(
      p2.x + Math.cos(fAng1) * 0.12,
      floorLocalY + 0.003,
      p2.z + Math.sin(fAng1) * 0.12
    );
    const fp2 = new THREE.Vector3(
      Math.cos(fAng2) * fReach,
      floorLocalY,
      Math.sin(fAng2) * fReach
    );
    addTaperingRoot([p2.clone(), fp1, fp2], 0.017, 0.003);
    floorVeinSeeds.push({ pos: fp2.clone(), angle: fAng2, dist: 0.36, branch: (i + 0.5) / primaryCount });
  }

  return {
    geometry: buildOrigamiBufferGeometry(triangles),
    floorVeinSeeds,
  };
}

/** Fine branching red capillary veins continuing directly out of the sculpted split root tips */
function createCapillaryFloorVeins(
  seeds: Array<{ pos: THREE.Vector3; angle: number; dist: number; branch: number }>,
  sharedUniforms: NeonGlassUniforms,
  redHex: number
): THREE.LineSegments {
  const positions: number[] = [];
  const dists: number[] = [];
  const branches: number[] = [];
  const floorLocalY = -1.8;

  const pseudoRand = (seed: number) => {
    const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  };

  seeds.forEach((seed, idx) => {
    // Each 3D root tip splits into 2 delicate tapering red floor capillaries
    for (let fork = 0; fork < 2; fork++) {
      const sign = fork === 0 ? -1 : 1;
      let curX = seed.pos.x;
      let curZ = seed.pos.z;
      let curD = seed.dist;
      let curAng = seed.angle + sign * (0.18 + pseudoRand(idx * 13 + fork * 7) * 0.28);
      const segs = 5;

      for (let s = 1; s <= segs; s++) {
        curAng += (pseudoRand(idx * 29 + fork * 17 + s * 11) - 0.5) * 0.42;
        const stepLen = 0.075 + pseudoRand(idx * 7 + s * 19) * 0.055;
        const nx = curX + Math.cos(curAng) * stepLen;
        const nz = curZ + Math.sin(curAng) * stepLen;
        const nd = Math.min(1.0, curD + (1.0 - seed.dist) / segs);

        positions.push(curX, floorLocalY, curZ, nx, floorLocalY, nz);
        dists.push(curD, nd);
        branches.push(seed.branch + fork * 0.08, seed.branch + fork * 0.08);

        // Tiny micro-offshoot halfway out
        if (s === 2) {
          const microAng = curAng - sign * (0.45 + pseudoRand(idx * 41 + fork) * 0.25);
          const mx = nx + Math.cos(microAng) * 0.11;
          const mz = nz + Math.sin(microAng) * 0.11;
          positions.push(nx, floorLocalY, nz, mx, floorLocalY, mz);
          dists.push(nd, Math.min(1.0, nd + 0.26));
          branches.push(seed.branch, seed.branch);
        }

        curX = nx;
        curZ = nz;
        curD = nd;
      }
    }
  });

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('aDist', new THREE.Float32BufferAttribute(dists, 1));
  geo.setAttribute('aBranch', new THREE.Float32BufferAttribute(branches, 1));

  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: sharedUniforms.uTime,
      uAwakeness: sharedUniforms.uAwakeness,
      uPulseStrength: sharedUniforms.uPulseStrength,
      uPrimary: { value: new THREE.Color(redHex) },
    },
    vertexShader: ROOT_VEIN_VERTEX,
    fragmentShader: ROOT_VEIN_FRAGMENT,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  return new THREE.LineSegments(geo, mat);
}

export class OrigamiRose {
  public readonly root = new THREE.Group();
  public readonly headGroup = new THREE.Group();
  public readonly corePrism: THREE.Mesh;
  public readonly coreWorldPos = new THREE.Vector3();

  private readonly petals: PetalUnit[] = [];
  private readonly sepals: SepalUnit[] = [];
  private readonly leaves: LeafUnit[] = [];
  private readonly stemMaterial: THREE.ShaderMaterial;
  private readonly foliageMaterial: THREE.ShaderMaterial;
  private readonly coreMaterial: THREE.MeshBasicMaterial;

  private phase = 0;
  private phaseElapsed = 0;
  private stemGrow = 0.08;
  private currentBaseY = -0.22;
  private tiltX = 0;
  private tiltZ = 0;
  private targetTiltX = 0;
  private targetTiltZ = 0;
  private userYaw = 0;
  private targetUserYaw = 0;
  private userPitch = 0;
  private targetUserPitch = 0;
  private autoSpinAngle = 0;
  private pulseExcite = 0;

  constructor(private readonly sharedUniforms: NeonGlassUniforms) {
    const c = EXPERIENCE_CONFIG.colors;

    this.headGroup.position.set(0, 0.06, 0);
    this.root.add(this.headGroup);

    // 1. Rejuvenating Stem Material (fades into floor + red pulses turn into neon emerald green)
    this.stemMaterial = createNeonGlassMaterial(sharedUniforms, {
      obsidianColor: 0x030806,
      deepGlassColor: 0x071d14,
      edgePrimary: c.stemNeon,
      edgeSecondary: c.stemSecondary,
      rimColor: c.stemNeon,
      edgeWidth: 1.05,
      useIndependentGrow: true,
      stemSiphon: true,
    });

    // Separate crisp emerald-obsidian foliage material for leaves & calyx sepals
    this.foliageMaterial = createNeonGlassMaterial(sharedUniforms, {
      obsidianColor: 0x030806,
      deepGlassColor: 0x071d14,
      edgePrimary: c.stemNeon,
      edgeSecondary: c.stemSecondary,
      rimColor: c.stemNeon,
      edgeWidth: 1.05,
      useIndependentGrow: true,
    });

    const stemMesh = new THREE.Mesh(createOrigamiStemGeometry(), this.stemMaterial);
    this.root.add(stemMesh);

    // Sculpted 3D origami roots physically splitting out of the stem bottom + fine red floor veins
    const { geometry: splitRootsGeo, floorVeinSeeds } = createSplitRootGeometry();
    const splitRootsMesh = new THREE.Mesh(splitRootsGeo, this.stemMaterial);
    this.root.add(splitRootsMesh);

    const floorVeins = createCapillaryFloorVeins(floorVeinSeeds, sharedUniforms, c.neonRose);
    this.root.add(floorVeins);

    // Coplanar dark-floor fade + crisp geometric ring sitting directly under the split roots
    const floorBaseMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: sharedUniforms.uTime,
        uAwakeness: sharedUniforms.uAwakeness,
        uPulseStrength: sharedUniforms.uPulseStrength,
        uPrimary: { value: new THREE.Color(c.neonCrimson) },
      },
      vertexShader: FLOOR_BASE_VERTEX,
      fragmentShader: FLOOR_BASE_FRAGMENT,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });
    const floorBaseMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.15, 2.15), floorBaseMat);
    floorBaseMesh.rotation.x = -Math.PI / 2;
    floorBaseMesh.position.set(0, -1.805, 0);
    this.root.add(floorBaseMesh);

    // 2. Origami Leaves along the S-curve stem
    const leafSpecs = [
      { pos: new THREE.Vector3(-0.03, -0.68, 0.02), yaw: -0.95, w: 0.32, l: 0.66, delay: 0.22 },
      { pos: new THREE.Vector3(0.03, -1.06, -0.01), yaw: 2.15, w: 0.29, l: 0.6, delay: 0.34 },
      { pos: new THREE.Vector3(-0.02, -0.44, -0.03), yaw: 0.85, w: 0.23, l: 0.46, delay: 0.14 },
    ];

    for (const spec of leafSpecs) {
      const pivot = new THREE.Group();
      pivot.position.copy(spec.pos);
      pivot.rotation.y = spec.yaw;
      const geo = createOrigamiLeafGeometry(spec.w, spec.l);
      const mesh = new THREE.Mesh(geo, this.foliageMaterial);
      pivot.add(mesh);
      this.root.add(pivot);

      this.leaves.push({
        pivot,
        closedTilt: 0.18,
        openTilt: 1.06,
        currentTilt: 0.18,
        closedScale: 0.28,
        openScale: 1.0,
        currentScale: 0.28,
        delay: spec.delay,
      });
    }

    // 3. Faceted Crystal Calyx (5 pointed sepals cradling the rose base)
    const sepalGeo = createOrigamiSepalGeometry(0.24, 0.64);
    for (let i = 0; i < 5; i++) {
      const holder = new THREE.Group();
      holder.rotation.y = (i / 5) * Math.PI * 2 + 0.3;

      const pivot = new THREE.Group();
      pivot.position.set(0, -0.04, 0.14);
      const mesh = new THREE.Mesh(sepalGeo, this.foliageMaterial);
      pivot.add(mesh);
      holder.add(pivot);
      this.headGroup.add(holder);

      this.sepals.push({
        pivot,
        closedTilt: -0.18,
        openTilt: 1.48,
        currentTilt: -0.18,
        delay: 0.08 + i * 0.05,
      });
    }

    // 4. Deep Crimson Ember Prism inside the tight rose heart (never white!)
    const coreGeo = new THREE.OctahedronGeometry(0.11, 0);
    coreGeo.scale(0.8, 1.5, 0.8);
    this.coreMaterial = new THREE.MeshBasicMaterial({
      color: new THREE.Color(c.neonHotCore),
    });
    this.corePrism = new THREE.Mesh(coreGeo, this.coreMaterial);
    this.corePrism.position.set(0, 0.38, 0);
    this.headGroup.add(this.corePrism);

    // 5. Tightly Sculpted Classic Rose Spiral (34 solid dark-ruby origami petals across 5 tiers)
    // Angles stay proudly cupped (max ~50 deg on outer guard petals) so it ALWAYS reads unmistakably as a rose!
    const petalMaterial = createNeonGlassMaterial(sharedUniforms);
    const goldenAngle = 2.399963229728653;

    const tierConfigs = [
      // Tier 0: proud tight spiral bud center (stays nearly vertical!)
      { count: 5, radius: 0.095, yOff: 0.09, w: 0.44, h: 0.78, cup: 0.19, recurve: 0.02, closed: 0.04, awaken: 0.08, bloom: 0.14, radiance: 0.18 },
      // Tier 1: inner cupped crown wrapping around the core
      { count: 6, radius: 0.145, yOff: 0.07, w: 0.58, h: 0.88, cup: 0.24, recurve: 0.08, closed: 0.08, awaken: 0.14, bloom: 0.27, radiance: 0.34 },
      // Tier 2: lush mid-rose goblet layer
      { count: 7, radius: 0.195, yOff: 0.05, w: 0.7, h: 0.96, cup: 0.27, recurve: 0.14, closed: 0.13, awaken: 0.21, bloom: 0.43, radiance: 0.52 },
      // Tier 3: graceful outer rose petals with recurved tips
      { count: 8, radius: 0.245, yOff: 0.02, w: 0.8, h: 1.03, cup: 0.26, recurve: 0.21, closed: 0.18, awaken: 0.29, bloom: 0.6, radiance: 0.71 },
      // Tier 4: outer guard petals framing the goblet silhouette (never flat!)
      { count: 8, radius: 0.285, yOff: -0.01, w: 0.86, h: 1.04, cup: 0.23, recurve: 0.27, closed: 0.23, awaken: 0.37, bloom: 0.76, radiance: 0.88 },
    ];

    let globalIdx = 0;
    for (let t = 0; t < tierConfigs.length; t++) {
      const cfg = tierConfigs[t];
      const petalGeo = createOrigamiPetalGeometry(cfg.w, cfg.h, cfg.cup, cfg.recurve);

      for (let i = 0; i < cfg.count; i++) {
        const angle = globalIdx * goldenAngle + t * 0.48;
        const holder = new THREE.Group();
        holder.rotation.y = angle;
        holder.position.y = cfg.yOff;

        const pivot = new THREE.Group();
        pivot.position.set(0, 0, cfg.radius);

        const baseRoll = ((globalIdx % 3) - 1) * 0.04;
        const mesh = new THREE.Mesh(petalGeo, petalMaterial);
        pivot.add(mesh);
        holder.add(pivot);
        this.headGroup.add(holder);

        const tipLocal = new THREE.Vector3(0, cfg.h * 1.02, cfg.cup * 0.42 + cfg.recurve);

        this.petals.push({
          pivot,
          tipLocal,
          tier: t,
          spiralIndex: globalIdx,
          closedTilt: cfg.closed,
          awakenTilt: cfg.awaken,
          bloomTilt: cfg.bloom,
          radianceTilt: cfg.radiance,
          currentTilt: cfg.closed,
          staggerDelay: (4 - t) * 0.1 + (i / cfg.count) * 0.16,
          baseRoll,
          breathPhase: globalIdx * 0.55,
        });

        globalIdx++;
      }
    }

    this.root.position.set(0, -0.24, 0);
  }

  public setPhase(nextPhase: number): void {
    this.phase = nextPhase;
    this.phaseElapsed = 0;
  }

  public reset(): void {
    this.phase = 0;
    this.phaseElapsed = 0;
    this.targetTiltX = 0;
    this.targetTiltZ = 0;
    this.targetUserYaw = 0;
    this.targetUserPitch = 0;
    this.pulseExcite = 0;
  }

  public triggerPulseExcite(strength = 1.0): void {
    this.pulseExcite = Math.min(1.2, this.pulseExcite + strength * 0.75);
  }

  public setInteractiveTilt(nx: number, ny: number): void {
    this.targetTiltZ = -nx * 0.15;
    this.targetTiltX = ny * 0.13;
  }

  public addUserRotation(deltaYaw: number): void {
    this.targetUserYaw += deltaYaw;
  }

  public addUserPitch(deltaPitch: number): void {
    this.targetUserPitch = THREE.MathUtils.clamp(this.targetUserPitch + deltaPitch, -0.35, 0.85);
  }

  public getPetalTipWorldPositions(): THREE.Vector3[] {
    this.root.updateWorldMatrix(true, true);
    const results: THREE.Vector3[] = [];
    for (const p of this.petals) {
      const worldTip = p.tipLocal.clone();
      p.pivot.localToWorld(worldTip);
      results.push(worldTip);
    }
    return results;
  }

  public getCoreScreenPosition(camera: THREE.Camera): THREE.Vector3 {
    this.corePrism.getWorldPosition(this.coreWorldPos);
    return this.coreWorldPos.clone().project(camera);
  }

  public update(dt: number, elapsed: number, holdCharge: number): void {
    this.phaseElapsed += dt;

    const fastLerp = 1 - Math.exp(-7.5 * dt);
    const mediumLerp = 1 - Math.exp(-3.4 * dt);
    const slowLerp = 1 - Math.exp(-1.9 * dt);

    this.pulseExcite *= Math.exp(-3.4 * dt);

    const targetStemGrow = this.phase >= 1 ? 1.0 : 0.12;
    this.stemGrow += (targetStemGrow - this.stemGrow) * (1 - Math.exp(-2.1 * dt));
    this.stemMaterial.uniforms.uGrowProgress.value = this.stemGrow;
    this.foliageMaterial.uniforms.uGrowProgress.value = this.stemGrow;

    // Keep stem base grounded firmly on the floor (-0.24) while the rose head gently breathes above
    this.currentBaseY += (-0.24 - this.currentBaseY) * slowLerp;
    this.root.position.y = this.currentBaseY;
    this.headGroup.position.y = 0.06 + Math.sin(elapsed * (this.phase >= 2 ? 1.0 : 0.72)) * 0.018;

    const spinRate = this.phase === 0 ? 0.07 : this.phase === 1 ? 0.13 : 0.19;
    this.autoSpinAngle += dt * spinRate;

    this.userYaw += (this.targetUserYaw - this.userYaw) * fastLerp;
    this.userPitch += (this.targetUserPitch - this.userPitch) * fastLerp;
    this.tiltX += (this.targetTiltX - this.tiltX) * mediumLerp;
    this.tiltZ += (this.targetTiltZ - this.tiltZ) * mediumLerp;

    // Forward pitch so the rose's spiral top is clearly visible, plus interactive vertical rotation
    const presentationPitch = this.phase >= 2 ? 0.44 : 0.32;
    this.root.rotation.x = presentationPitch + this.userPitch + this.tiltX;
    this.root.rotation.z = this.tiltZ;
    this.root.rotation.y = this.autoSpinAngle + this.userYaw;

    for (const leaf of this.leaves) {
      const unlocked = this.phase >= 1 && this.phaseElapsed >= leaf.delay;
      const targetT = unlocked || this.phase >= 2 ? leaf.openTilt : leaf.closedTilt;
      const targetS = unlocked || this.phase >= 2 ? leaf.openScale : leaf.closedScale;
      leaf.currentTilt += (targetT - leaf.currentTilt) * mediumLerp;
      leaf.currentScale += (targetS - leaf.currentScale) * mediumLerp;

      const sway = Math.sin(elapsed * 1.5 + leaf.delay * 10) * 0.02 * (this.phase >= 1 ? 1 : 0);
      leaf.pivot.rotation.x = leaf.currentTilt + sway;
      leaf.pivot.scale.setScalar(leaf.currentScale);
    }

    for (const sepal of this.sepals) {
      const unlocked = this.phase >= 1 && this.phaseElapsed >= sepal.delay;
      const targetT =
        this.phase >= 2
          ? sepal.openTilt * 1.05
          : unlocked
            ? sepal.openTilt * 0.78
            : sepal.closedTilt;
      sepal.currentTilt += (targetT - sepal.currentTilt) * mediumLerp;
      sepal.pivot.rotation.x = sepal.currentTilt;
    }

    for (const petal of this.petals) {
      let targetTilt = petal.closedTilt;
      if (this.phase === 1) {
        targetTilt = petal.awakenTilt;
      } else if (this.phase === 2) {
        const ready = this.phaseElapsed >= petal.staggerDelay;
        targetTilt = ready ? petal.bloomTilt : petal.awakenTilt;
      } else if (this.phase >= 3) {
        targetTilt = petal.radianceTilt;
      }

      const petalLerp = 1 - Math.exp(-(this.phase === 2 ? 2.6 : 3.2) * dt);
      petal.currentTilt += (targetTilt - petal.currentTilt) * petalLerp;

      const breathAmp = this.phase >= 2 ? 0.02 : 0.008;
      const breath = Math.sin(elapsed * 1.4 + petal.breathPhase) * breathAmp;
      const pulseLift = this.pulseExcite * 0.042 * (0.35 + petal.tier * 0.14);
      const holdOpen = holdCharge * 0.08 * (0.3 + petal.tier * 0.14);

      petal.pivot.rotation.x = petal.currentTilt + breath + pulseLift + holdOpen;
      petal.pivot.rotation.z = petal.baseRoll + Math.cos(elapsed * 1.05 + petal.breathPhase) * 0.01;
    }

    // Subtle glowing crimson ember heart
    this.corePrism.rotation.y = -elapsed * 0.75;
    const corePulse = 0.92 + Math.sin(elapsed * 2.8) * 0.06 + this.pulseExcite * 0.14 + holdCharge * 0.25;
    this.corePrism.scale.setScalar(corePulse);

    const coreDark = this.phase === 0 ? 0.22 : this.phase === 1 ? 0.58 : 0.85;
    this.coreMaterial.color.setRGB(
      coreDark * 0.88 + holdCharge * 0.12,
      coreDark * 0.04,
      coreDark * 0.14
    );

    this.corePrism.getWorldPosition(this.coreWorldPos);
    this.sharedUniforms.uCorePos.value.copy(this.coreWorldPos);

    const targetCoreLight =
      this.phase === 0 ? 0.12 : this.phase === 1 ? 0.45 : this.phase === 2 ? 0.78 : 0.95;
    this.sharedUniforms.uCoreIntensity.value +=
      (targetCoreLight + this.pulseExcite * 0.35 + holdCharge * 0.65 - this.sharedUniforms.uCoreIntensity.value) *
      fastLerp;
  }
}
