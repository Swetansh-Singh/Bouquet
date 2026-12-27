import{M as D,O as Pe,B as Q,F as N,S as F,U as oe,V as L,W as O,H as Y,N as be,C as Me,a as S,b as p,A as _,c as ue,D as de,P as pe,G as H,d as Te,e as me,L as Se,f as B,g as X,h as fe,R as ge,i as ve,j as Ce,k as Re,l as Ae,m as Ee,n as ke,o as Le}from"./three-DM416rbe.js";(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const o of document.querySelectorAll('link[rel="modulepreload"]'))s(o);new MutationObserver(o=>{for(const i of o)if(i.type==="childList")for(const a of i.addedNodes)a.tagName==="LINK"&&a.rel==="modulepreload"&&s(a)}).observe(document,{childList:!0,subtree:!0});function t(o){const i={};return o.integrity&&(i.integrity=o.integrity),o.referrerPolicy&&(i.referrerPolicy=o.referrerPolicy),o.crossOrigin==="use-credentials"?i.credentials="include":o.crossOrigin==="anonymous"?i.credentials="omit":i.credentials="same-origin",i}function s(o){if(o.ep)return;o.ep=!0;const i=t(o);fetch(o.href,i)}})();const we={name:"CopyShader",uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform float opacity;

		uniform sampler2D tDiffuse;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = opacity * texel;


		}`};class q{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error("THREE.Pass: .render() must be implemented in derived pass.")}dispose(){}}const Fe=new Pe(-1,1,1,-1,0,1);class Be extends Q{constructor(){super(),this.setAttribute("position",new N([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new N([0,2,0,0,2,0],2))}}const De=new Be;class ye{constructor(e){this._mesh=new D(De,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,Fe)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}}class Ge extends q{constructor(e,t){super(),this.textureID=t!==void 0?t:"tDiffuse",e instanceof F?(this.uniforms=e.uniforms,this.material=e):e&&(this.uniforms=oe.clone(e.uniforms),this.material=new F({name:e.name!==void 0?e.name:"unspecified",defines:Object.assign({},e.defines),uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader})),this.fsQuad=new ye(this.material)}render(e,t,s){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=s.texture),this.fsQuad.material=this.material,this.renderToScreen?(e.setRenderTarget(null),this.fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this.fsQuad.render(e))}dispose(){this.material.dispose(),this.fsQuad.dispose()}}class he extends q{constructor(e,t){super(),this.scene=e,this.camera=t,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(e,t,s){const o=e.getContext(),i=e.state;i.buffers.color.setMask(!1),i.buffers.depth.setMask(!1),i.buffers.color.setLocked(!0),i.buffers.depth.setLocked(!0);let a,c;this.inverse?(a=0,c=1):(a=1,c=0),i.buffers.stencil.setTest(!0),i.buffers.stencil.setOp(o.REPLACE,o.REPLACE,o.REPLACE),i.buffers.stencil.setFunc(o.ALWAYS,a,4294967295),i.buffers.stencil.setClear(c),i.buffers.stencil.setLocked(!0),e.setRenderTarget(s),this.clear&&e.clear(),e.render(this.scene,this.camera),e.setRenderTarget(t),this.clear&&e.clear(),e.render(this.scene,this.camera),i.buffers.color.setLocked(!1),i.buffers.depth.setLocked(!1),i.buffers.color.setMask(!0),i.buffers.depth.setMask(!0),i.buffers.stencil.setLocked(!1),i.buffers.stencil.setFunc(o.EQUAL,1,4294967295),i.buffers.stencil.setOp(o.KEEP,o.KEEP,o.KEEP),i.buffers.stencil.setLocked(!0)}}class ze extends q{constructor(){super(),this.needsSwap=!1}render(e){e.state.buffers.stencil.setLocked(!1),e.state.buffers.stencil.setTest(!1)}}class He{constructor(e,t){if(this.renderer=e,this._pixelRatio=e.getPixelRatio(),t===void 0){const s=e.getSize(new L);this._width=s.width,this._height=s.height,t=new O(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:Y}),t.texture.name="EffectComposer.rt1"}else this._width=t.width,this._height=t.height;this.renderTarget1=t,this.renderTarget2=t.clone(),this.renderTarget2.texture.name="EffectComposer.rt2",this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new Ge(we),this.copyPass.material.blending=be,this.clock=new Me}swapBuffers(){const e=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=e}addPass(e){this.passes.push(e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(e,t){this.passes.splice(t,0,e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(e){const t=this.passes.indexOf(e);t!==-1&&this.passes.splice(t,1)}isLastEnabledPass(e){for(let t=e+1;t<this.passes.length;t++)if(this.passes[t].enabled)return!1;return!0}render(e){e===void 0&&(e=this.clock.getDelta());const t=this.renderer.getRenderTarget();let s=!1;for(let o=0,i=this.passes.length;o<i;o++){const a=this.passes[o];if(a.enabled!==!1){if(a.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(o),a.render(this.renderer,this.writeBuffer,this.readBuffer,e,s),a.needsSwap){if(s){const c=this.renderer.getContext(),r=this.renderer.state.buffers.stencil;r.setFunc(c.NOTEQUAL,1,4294967295),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,e),r.setFunc(c.EQUAL,1,4294967295)}this.swapBuffers()}he!==void 0&&(a instanceof he?s=!0:a instanceof ze&&(s=!1))}}this.renderer.setRenderTarget(t)}reset(e){if(e===void 0){const t=this.renderer.getSize(new L);this._pixelRatio=this.renderer.getPixelRatio(),this._width=t.width,this._height=t.height,e=this.renderTarget1.clone(),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=e,this.renderTarget2=e.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(e,t){this._width=e,this._height=t;const s=this._width*this._pixelRatio,o=this._height*this._pixelRatio;this.renderTarget1.setSize(s,o),this.renderTarget2.setSize(s,o);for(let i=0;i<this.passes.length;i++)this.passes[i].setSize(s,o)}setPixelRatio(e){this._pixelRatio=e,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}}class Ie extends q{constructor(e,t,s=null,o=null,i=null){super(),this.scene=e,this.camera=t,this.overrideMaterial=s,this.clearColor=o,this.clearAlpha=i,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this._oldClearColor=new S}render(e,t,s){const o=e.autoClear;e.autoClear=!1;let i,a;this.overrideMaterial!==null&&(a=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(e.getClearColor(this._oldClearColor),e.setClearColor(this.clearColor,e.getClearAlpha())),this.clearAlpha!==null&&(i=e.getClearAlpha(),e.setClearAlpha(this.clearAlpha)),this.clearDepth==!0&&e.clearDepth(),e.setRenderTarget(this.renderToScreen?null:s),this.clear===!0&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),e.render(this.scene,this.camera),this.clearColor!==null&&e.setClearColor(this._oldClearColor),this.clearAlpha!==null&&e.setClearAlpha(i),this.overrideMaterial!==null&&(this.scene.overrideMaterial=a),e.autoClear=o}}const We={uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new S(0)},defaultOpacity:{value:0}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform sampler2D tDiffuse;
		uniform vec3 defaultColor;
		uniform float defaultOpacity;
		uniform float luminosityThreshold;
		uniform float smoothWidth;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );

			float v = luminance( texel.xyz );

			vec4 outputColor = vec4( defaultColor.rgb, defaultOpacity );

			float alpha = smoothstep( luminosityThreshold, luminosityThreshold + smoothWidth, v );

			gl_FragColor = mix( outputColor, texel, alpha );

		}`};class V extends q{constructor(e,t,s,o){super(),this.strength=t!==void 0?t:1,this.radius=s,this.threshold=o,this.resolution=e!==void 0?new L(e.x,e.y):new L(256,256),this.clearColor=new S(0,0,0),this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let i=Math.round(this.resolution.x/2),a=Math.round(this.resolution.y/2);this.renderTargetBright=new O(i,a,{type:Y}),this.renderTargetBright.texture.name="UnrealBloomPass.bright",this.renderTargetBright.texture.generateMipmaps=!1;for(let h=0;h<this.nMips;h++){const u=new O(i,a,{type:Y});u.texture.name="UnrealBloomPass.h"+h,u.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(u);const l=new O(i,a,{type:Y});l.texture.name="UnrealBloomPass.v"+h,l.texture.generateMipmaps=!1,this.renderTargetsVertical.push(l),i=Math.round(i/2),a=Math.round(a/2)}const c=We;this.highPassUniforms=oe.clone(c.uniforms),this.highPassUniforms.luminosityThreshold.value=o,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new F({uniforms:this.highPassUniforms,vertexShader:c.vertexShader,fragmentShader:c.fragmentShader}),this.separableBlurMaterials=[];const r=[3,5,7,9,11];i=Math.round(this.resolution.x/2),a=Math.round(this.resolution.y/2);for(let h=0;h<this.nMips;h++)this.separableBlurMaterials.push(this.getSeparableBlurMaterial(r[h])),this.separableBlurMaterials[h].uniforms.invSize.value=new L(1/i,1/a),i=Math.round(i/2),a=Math.round(a/2);this.compositeMaterial=this.getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=t,this.compositeMaterial.uniforms.bloomRadius.value=.1;const n=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=n,this.bloomTintColors=[new p(1,1,1),new p(1,1,1),new p(1,1,1),new p(1,1,1),new p(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors;const d=we;this.copyUniforms=oe.clone(d.uniforms),this.blendMaterial=new F({uniforms:this.copyUniforms,vertexShader:d.vertexShader,fragmentShader:d.fragmentShader,blending:_,depthTest:!1,depthWrite:!1,transparent:!0}),this.enabled=!0,this.needsSwap=!1,this._oldClearColor=new S,this.oldClearAlpha=1,this.basic=new ue,this.fsQuad=new ye(null)}dispose(){for(let e=0;e<this.renderTargetsHorizontal.length;e++)this.renderTargetsHorizontal[e].dispose();for(let e=0;e<this.renderTargetsVertical.length;e++)this.renderTargetsVertical[e].dispose();this.renderTargetBright.dispose();for(let e=0;e<this.separableBlurMaterials.length;e++)this.separableBlurMaterials[e].dispose();this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this.basic.dispose(),this.fsQuad.dispose()}setSize(e,t){let s=Math.round(e/2),o=Math.round(t/2);this.renderTargetBright.setSize(s,o);for(let i=0;i<this.nMips;i++)this.renderTargetsHorizontal[i].setSize(s,o),this.renderTargetsVertical[i].setSize(s,o),this.separableBlurMaterials[i].uniforms.invSize.value=new L(1/s,1/o),s=Math.round(s/2),o=Math.round(o/2)}render(e,t,s,o,i){e.getClearColor(this._oldClearColor),this.oldClearAlpha=e.getClearAlpha();const a=e.autoClear;e.autoClear=!1,e.setClearColor(this.clearColor,0),i&&e.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this.fsQuad.material=this.basic,this.basic.map=s.texture,e.setRenderTarget(null),e.clear(),this.fsQuad.render(e)),this.highPassUniforms.tDiffuse.value=s.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this.fsQuad.material=this.materialHighPassFilter,e.setRenderTarget(this.renderTargetBright),e.clear(),this.fsQuad.render(e);let c=this.renderTargetBright;for(let r=0;r<this.nMips;r++)this.fsQuad.material=this.separableBlurMaterials[r],this.separableBlurMaterials[r].uniforms.colorTexture.value=c.texture,this.separableBlurMaterials[r].uniforms.direction.value=V.BlurDirectionX,e.setRenderTarget(this.renderTargetsHorizontal[r]),e.clear(),this.fsQuad.render(e),this.separableBlurMaterials[r].uniforms.colorTexture.value=this.renderTargetsHorizontal[r].texture,this.separableBlurMaterials[r].uniforms.direction.value=V.BlurDirectionY,e.setRenderTarget(this.renderTargetsVertical[r]),e.clear(),this.fsQuad.render(e),c=this.renderTargetsVertical[r];this.fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,e.setRenderTarget(this.renderTargetsHorizontal[0]),e.clear(),this.fsQuad.render(e),this.fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,i&&e.state.buffers.stencil.setTest(!0),this.renderToScreen?(e.setRenderTarget(null),this.fsQuad.render(e)):(e.setRenderTarget(s),this.fsQuad.render(e)),e.setClearColor(this._oldClearColor,this.oldClearAlpha),e.autoClear=a}getSeparableBlurMaterial(e){const t=[];for(let s=0;s<e;s++)t.push(.39894*Math.exp(-.5*s*s/(e*e))/e);return new F({defines:{KERNEL_RADIUS:e},uniforms:{colorTexture:{value:null},invSize:{value:new L(.5,.5)},direction:{value:new L(.5,.5)},gaussianCoefficients:{value:t}},vertexShader:`varying vec2 vUv;
				void main() {
					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
				}`,fragmentShader:`#include <common>
				varying vec2 vUv;
				uniform sampler2D colorTexture;
				uniform vec2 invSize;
				uniform vec2 direction;
				uniform float gaussianCoefficients[KERNEL_RADIUS];

				void main() {
					float weightSum = gaussianCoefficients[0];
					vec3 diffuseSum = texture2D( colorTexture, vUv ).rgb * weightSum;
					for( int i = 1; i < KERNEL_RADIUS; i ++ ) {
						float x = float(i);
						float w = gaussianCoefficients[i];
						vec2 uvOffset = direction * invSize * x;
						vec3 sample1 = texture2D( colorTexture, vUv + uvOffset ).rgb;
						vec3 sample2 = texture2D( colorTexture, vUv - uvOffset ).rgb;
						diffuseSum += (sample1 + sample2) * w;
						weightSum += 2.0 * w;
					}
					gl_FragColor = vec4(diffuseSum/weightSum, 1.0);
				}`})}getCompositeMaterial(e){return new F({defines:{NUM_MIPS:e},uniforms:{blurTexture1:{value:null},blurTexture2:{value:null},blurTexture3:{value:null},blurTexture4:{value:null},blurTexture5:{value:null},bloomStrength:{value:1},bloomFactors:{value:null},bloomTintColors:{value:null},bloomRadius:{value:0}},vertexShader:`varying vec2 vUv;
				void main() {
					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
				}`,fragmentShader:`varying vec2 vUv;
				uniform sampler2D blurTexture1;
				uniform sampler2D blurTexture2;
				uniform sampler2D blurTexture3;
				uniform sampler2D blurTexture4;
				uniform sampler2D blurTexture5;
				uniform float bloomStrength;
				uniform float bloomRadius;
				uniform float bloomFactors[NUM_MIPS];
				uniform vec3 bloomTintColors[NUM_MIPS];

				float lerpBloomFactor(const in float factor) {
					float mirrorFactor = 1.2 - factor;
					return mix(factor, mirrorFactor, bloomRadius);
				}

				void main() {
					gl_FragColor = bloomStrength * ( lerpBloomFactor(bloomFactors[0]) * vec4(bloomTintColors[0], 1.0) * texture2D(blurTexture1, vUv) +
						lerpBloomFactor(bloomFactors[1]) * vec4(bloomTintColors[1], 1.0) * texture2D(blurTexture2, vUv) +
						lerpBloomFactor(bloomFactors[2]) * vec4(bloomTintColors[2], 1.0) * texture2D(blurTexture3, vUv) +
						lerpBloomFactor(bloomFactors[3]) * vec4(bloomTintColors[3], 1.0) * texture2D(blurTexture4, vUv) +
						lerpBloomFactor(bloomFactors[4]) * vec4(bloomTintColors[4], 1.0) * texture2D(blurTexture5, vUv) );
				}`})}}V.BlurDirectionX=new L(1,0);V.BlurDirectionY=new L(0,1);const E={messageLead:"I love you",messageName:"Chayanika",secretMessage:"Even in the deepest dark, a single touch from you turns everything into light.",prompts:{phase1:"Touch again to bloom",phase2:"One last touch"},colors:{background:131331,obsidian:590083,deepGlass:2490890,neonCrimson:15073315,neonRose:16717368,neonHotCore:13107234,neonRimRed:16721992,stemNeon:960628,stemSecondary:1497491,fingerLight:16718906},interaction:{phaseCooldownSec:.55,secretHoldDurationSec:1.15,maxDpr:2,minDpr:1.15}},_e=`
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
`,Ve=`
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
`;function Ue(){const v=E.colors;return{uTime:{value:0},uAwakeness:{value:0},uBloomEnergy:{value:0},uFingerPos:{value:new p(0,.6,2.2)},uFingerIntensity:{value:0},uFingerColor:{value:new S(v.fingerLight)},uCorePos:{value:new p(0,.42,0)},uCoreIntensity:{value:.14},uPulseOrigin:{value:new p(0,0,0)},uPulseRadius:{value:10},uPulseStrength:{value:0},uObsidianColor:{value:new S(v.obsidian)},uDeepGlassColor:{value:new S(v.deepGlass)},uEdgePrimary:{value:new S(v.neonCrimson)},uEdgeSecondary:{value:new S(v.neonRose)},uRimColor:{value:new S(v.neonRimRed)},uEdgeWidth:{value:1.08},uGrowProgress:{value:1},uHoldCharge:{value:0}}}function ie(v,e){const t={...v,uStemSiphon:{value:e?.stemSiphon?1:0},uSiphonRed:{value:new S(E.colors.neonRose)},uFloorY:{value:-2.04}};return e?.obsidianColor!==void 0&&(t.uObsidianColor={value:new S(e.obsidianColor)}),e?.deepGlassColor!==void 0&&(t.uDeepGlassColor={value:new S(e.deepGlassColor)}),e?.edgePrimary!==void 0&&(t.uEdgePrimary={value:new S(e.edgePrimary)}),e?.edgeSecondary!==void 0&&(t.uEdgeSecondary={value:new S(e.edgeSecondary)}),e?.rimColor!==void 0&&(t.uRimColor={value:new S(e.rimColor)}),e?.edgeWidth!==void 0&&(t.uEdgeWidth={value:e.edgeWidth}),e?.useIndependentGrow&&(t.uGrowProgress={value:0}),new F({uniforms:t,vertexShader:_e,fragmentShader:Ve,side:de,transparent:!1,depthWrite:!0})}function $(v){const e=v.length*3,t=new Float32Array(e*3),s=new Float32Array(e*3),o=new Float32Array(e*3),i=new Float32Array(e);let a=0,c=0,r=0,n=0;for(const h of v){const u=[h.a,h.b,h.c];for(let l=0;l<3;l++){const g=u[l];t[a++]=g.x,t[a++]=g.y,t[a++]=g.z,s[c++]=l===0?1:0,s[c++]=l===1?1:0,s[c++]=l===2?1:0,o[r++]=h.crease[0],o[r++]=h.crease[1],o[r++]=h.crease[2],i[n++]=h.heights[l]}}const d=new Q;return d.setAttribute("position",new B(t,3)),d.setAttribute("aBarycentric",new B(s,3)),d.setAttribute("aCreaseMask",new B(o,3)),d.setAttribute("aPetalHeight",new B(i,1)),d.computeVertexNormals(),d}function Ne(v,e,t,s){const o=new p(0,0,0),i=new p(0,e*.42,t*.56),a=new p(0,e*.78,t*.4),c=new p(0,e*1.02,t*.42+s),r=new p(-v*.36,e*.25,-t*.16),n=new p(v*.36,e*.25,-t*.16),d=new p(-v*.56,e*.61,-t*.46),h=new p(v*.56,e*.61,-t*.46),u=new p(-v*.36,e*.9,-t*.18+s*.55),l=new p(v*.36,e*.9,-t*.18+s*.55);return $([{a:o,b:r,c:i,crease:[.28,.58,1],heights:[0,.25,.42]},{a:o,b:i,c:n,crease:[.28,1,.58],heights:[0,.42,.25]},{a:r,b:d,c:i,crease:[.3,.28,1],heights:[.25,.61,.42]},{a:i,b:d,c:a,crease:[.34,.62,.3],heights:[.42,.61,.78]},{a:n,b:i,c:h,crease:[.3,1,.28],heights:[.25,.42,.61]},{a:i,b:a,c:h,crease:[.34,.3,.62],heights:[.42,.78,.61]},{a:d,b:u,c:a,crease:[.38,.34,1],heights:[.61,.9,.78]},{a:h,b:a,c:l,crease:[.38,1,.34],heights:[.61,.78,.9]},{a,b:u,c,crease:[1,.65,.38],heights:[.78,.9,1]},{a,b:c,c:l,crease:[1,.38,.65],heights:[.78,1,.9]}])}function Oe(v,e){const t=new p(0,0,0),s=new p(0,e*.42,.055),o=new p(-v*.5,e*.36,-.03),i=new p(v*.5,e*.36,-.03),a=new p(0,e,.16);return $([{a:t,b:o,c:s,crease:[.4,.7,1],heights:[0,.36,.42]},{a:t,b:s,c:i,crease:[.4,1,.7],heights:[0,.42,.36]},{a:s,b:o,c:a,crease:[1,.7,.4],heights:[.42,.36,1]},{a:s,b:a,c:i,crease:[1,.4,.7],heights:[.42,1,.36]}])}function Ye(v,e){const t=new p(0,0,0),s=new p(0,e*.38,-.06),o=new p(0,e*.74,-.02),i=new p(0,e,.09),a=new p(-v*.46,e*.32,.06),c=new p(v*.46,e*.32,.06),r=new p(-v*.36,e*.68,.05),n=new p(v*.36,e*.68,.05);return $([{a:t,b:a,c:s,crease:[.34,.72,1],heights:[0,.32,.38]},{a:t,b:s,c,crease:[.34,1,.72],heights:[0,.38,.32]},{a:s,b:a,c:r,crease:[1,.3,.34],heights:[.38,.32,.68]},{a:s,b:r,c:o,crease:[.35,.72,.3],heights:[.38,.68,.74]},{a:s,b:n,c,crease:[1,.34,.3],heights:[.38,.68,.32]},{a:s,b:o,c:n,crease:[.35,.3,.72],heights:[.38,.74,.68]},{a:o,b:r,c:i,crease:[1,.72,.35],heights:[.74,.68,1]},{a:o,b:i,c:n,crease:[1,.35,.72],heights:[.74,1,.68]}])}const Xe=`
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`,Qe=`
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
`,qe=`
  attribute float aDist;
  attribute float aBranch;

  varying float vDist;
  varying float vBranch;

  void main() {
    vDist = aDist;
    vBranch = aBranch;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`,$e=`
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
`;function je(){const v=new me([new p(0,-1.78,0),new p(.02,-1.35,-.02),new p(-.05,-.88,.03),new p(.03,-.44,-.01),new p(0,-.06,0)]),e=18,t=6,s=[],o=[];for(let a=0;a<=e;a++){const c=a/e,r=v.getPoint(c),n=v.getTangent(c).normalize(),d=Math.abs(n.y)<.99?new p(0,1,0):new p(1,0,0),h=new p().crossVectors(n,d).normalize(),u=new p().crossVectors(n,h).normalize(),g=.042+Math.pow(Math.max(0,1-c*5.2),2)*.024+Math.pow(c,4)*.068,P=[];for(let y=0;y<t;y++){const f=y/t*Math.PI*2,m=r.clone().addScaledVector(h,Math.cos(f)*g).addScaledVector(u,Math.sin(f)*g);P.push(m)}s.push(P),o.push(.05+c*.95)}const i=[];for(let a=0;a<e;a++){const c=s[a],r=s[a+1],n=o[a],d=o[a+1];for(let h=0;h<t;h++){const u=(h+1)%t;i.push({a:c[h],b:c[u],c:r[h],crease:[0,.86,.1],heights:[n,n,d]}),i.push({a:c[u],b:r[u],c:r[h],crease:[.1,0,.86],heights:[n,d,d]})}}return $(i)}function Ke(){const v=[],e=[],t=a=>{const c=Math.sin(a*127.1+311.7)*43758.5453;return c-Math.floor(c)},s=(a,c,r)=>{const n=new me(a),d=9,h=4,u=[];for(let l=0;l<=d;l++){const g=l/d,P=n.getPoint(g),y=n.getTangent(g).normalize(),f=Math.abs(y.y)<.96?new p(0,1,0):new p(1,0,0),m=new p().crossVectors(y,f).normalize(),w=new p().crossVectors(y,m).normalize(),b=X.lerp(c,r,Math.pow(g,.78)),T=[];for(let M=0;M<h;M++){const C=M/h*Math.PI*2+Math.PI*.25;T.push(P.clone().addScaledVector(m,Math.cos(C)*b).addScaledVector(w,Math.sin(C)*b))}u.push(T)}for(let l=0;l<d;l++){const g=u[l],P=u[l+1],y=.04*(1-l/d),f=.04*(1-(l+1)/d);for(let m=0;m<h;m++){const w=(m+1)%h;v.push({a:g[m],b:g[w],c:P[m],crease:[0,.92,.12],heights:[y,y,f]}),v.push({a:g[w],b:P[w],c:P[m],crease:[.12,0,.92],heights:[y,f,f]})}}};for(let a=0;a<6;a++){const c=a/6*Math.PI*2+(t(a+5)-.5)*.22,r=c+(t(a+17)-.5)*.34,n=r+(t(a+31)-.5)*.38,d=.38+t(a+47)*.16,h=new p(Math.cos(c)*.025,-1.62,Math.sin(c)*.025),u=new p(Math.cos(c)*.095,-1.76,Math.sin(c)*.095),l=new p(Math.cos(r)*(d*.58),-1.8+.008,Math.sin(r)*(d*.58)),g=new p(Math.cos(n)*d,-1.8,Math.sin(n)*d);s([h,u,l,g],.032,.004),e.push({pos:g.clone(),angle:n,dist:.28,branch:a/6});const P=a%2===0?1:-1,y=r+P*(.42+t(a+61)*.2),f=y+P*.22,m=d+.14,w=new p(l.x+Math.cos(y)*.12,-1.8+.003,l.z+Math.sin(y)*.12),b=new p(Math.cos(f)*m,-1.8,Math.sin(f)*m);s([l.clone(),w,b],.017,.003),e.push({pos:b.clone(),angle:f,dist:.36,branch:(a+.5)/6})}return{geometry:$(v),floorVeinSeeds:e}}function Ze(v,e,t){const s=[],o=[],i=[],c=d=>{const h=Math.sin(d*127.1+311.7)*43758.5453;return h-Math.floor(h)};v.forEach((d,h)=>{for(let u=0;u<2;u++){const l=u===0?-1:1;let g=d.pos.x,P=d.pos.z,y=d.dist,f=d.angle+l*(.18+c(h*13+u*7)*.28);const m=5;for(let w=1;w<=m;w++){f+=(c(h*29+u*17+w*11)-.5)*.42;const b=.075+c(h*7+w*19)*.055,T=g+Math.cos(f)*b,M=P+Math.sin(f)*b,C=Math.min(1,y+(1-d.dist)/m);if(s.push(g,-1.8,P,T,-1.8,M),o.push(y,C),i.push(d.branch+u*.08,d.branch+u*.08),w===2){const k=f-l*(.45+c(h*41+u)*.25),G=T+Math.cos(k)*.11,z=M+Math.sin(k)*.11;s.push(T,-1.8,M,G,-1.8,z),o.push(C,Math.min(1,C+.26)),i.push(d.branch,d.branch)}g=T,P=M,y=C}}});const r=new Q;r.setAttribute("position",new N(s,3)),r.setAttribute("aDist",new N(o,1)),r.setAttribute("aBranch",new N(i,1));const n=new F({uniforms:{uTime:e.uTime,uAwakeness:e.uAwakeness,uPulseStrength:e.uPulseStrength,uPrimary:{value:new S(t)}},vertexShader:qe,fragmentShader:$e,transparent:!0,depthWrite:!1,blending:_});return new Se(r,n)}class Je{constructor(e){this.sharedUniforms=e;const t=E.colors;this.headGroup.position.set(0,.06,0),this.root.add(this.headGroup),this.stemMaterial=ie(e,{obsidianColor:198662,deepGlassColor:466196,edgePrimary:t.stemNeon,edgeSecondary:t.stemSecondary,rimColor:t.stemNeon,edgeWidth:1.05,useIndependentGrow:!0,stemSiphon:!0}),this.foliageMaterial=ie(e,{obsidianColor:198662,deepGlassColor:466196,edgePrimary:t.stemNeon,edgeSecondary:t.stemSecondary,rimColor:t.stemNeon,edgeWidth:1.05,useIndependentGrow:!0});const s=new D(je(),this.stemMaterial);this.root.add(s);const{geometry:o,floorVeinSeeds:i}=Ke(),a=new D(o,this.stemMaterial);this.root.add(a);const c=Ze(i,e,t.neonRose);this.root.add(c);const r=new F({uniforms:{uTime:e.uTime,uAwakeness:e.uAwakeness,uPulseStrength:e.uPulseStrength,uPrimary:{value:new S(t.neonCrimson)}},vertexShader:Xe,fragmentShader:Qe,transparent:!0,depthWrite:!1,blending:_,side:de}),n=new D(new pe(2.15,2.15),r);n.rotation.x=-Math.PI/2,n.position.set(0,-1.805,0),this.root.add(n);const d=[{pos:new p(-.03,-.68,.02),yaw:-.95,w:.32,l:.66,delay:.22},{pos:new p(.03,-1.06,-.01),yaw:2.15,w:.29,l:.6,delay:.34},{pos:new p(-.02,-.44,-.03),yaw:.85,w:.23,l:.46,delay:.14}];for(const f of d){const m=new H;m.position.copy(f.pos),m.rotation.y=f.yaw;const w=Ye(f.w,f.l),b=new D(w,this.foliageMaterial);m.add(b),this.root.add(m),this.leaves.push({pivot:m,closedTilt:.18,openTilt:1.06,currentTilt:.18,closedScale:.28,openScale:1,currentScale:.28,delay:f.delay})}const h=Oe(.24,.64);for(let f=0;f<5;f++){const m=new H;m.rotation.y=f/5*Math.PI*2+.3;const w=new H;w.position.set(0,-.04,.14);const b=new D(h,this.foliageMaterial);w.add(b),m.add(w),this.headGroup.add(m),this.sepals.push({pivot:w,closedTilt:-.18,openTilt:1.48,currentTilt:-.18,delay:.08+f*.05})}const u=new Te(.11,0);u.scale(.8,1.5,.8),this.coreMaterial=new ue({color:new S(t.neonHotCore)}),this.corePrism=new D(u,this.coreMaterial),this.corePrism.position.set(0,.38,0),this.headGroup.add(this.corePrism);const l=ie(e),g=2.399963229728653,P=[{count:5,radius:.095,yOff:.09,w:.44,h:.78,cup:.19,recurve:.02,closed:.04,awaken:.08,bloom:.14,radiance:.18},{count:6,radius:.145,yOff:.07,w:.58,h:.88,cup:.24,recurve:.08,closed:.08,awaken:.14,bloom:.27,radiance:.34},{count:7,radius:.195,yOff:.05,w:.7,h:.96,cup:.27,recurve:.14,closed:.13,awaken:.21,bloom:.43,radiance:.52},{count:8,radius:.245,yOff:.02,w:.8,h:1.03,cup:.26,recurve:.21,closed:.18,awaken:.29,bloom:.6,radiance:.71},{count:8,radius:.285,yOff:-.01,w:.86,h:1.04,cup:.23,recurve:.27,closed:.23,awaken:.37,bloom:.76,radiance:.88}];let y=0;for(let f=0;f<P.length;f++){const m=P[f],w=Ne(m.w,m.h,m.cup,m.recurve);for(let b=0;b<m.count;b++){const T=y*g+f*.48,M=new H;M.rotation.y=T,M.position.y=m.yOff;const C=new H;C.position.set(0,0,m.radius);const k=(y%3-1)*.04,G=new D(w,l);C.add(G),M.add(C),this.headGroup.add(M);const z=new p(0,m.h*1.02,m.cup*.42+m.recurve);this.petals.push({pivot:C,tipLocal:z,tier:f,spiralIndex:y,closedTilt:m.closed,awakenTilt:m.awaken,bloomTilt:m.bloom,radianceTilt:m.radiance,currentTilt:m.closed,staggerDelay:(4-f)*.1+b/m.count*.16,baseRoll:k,breathPhase:y*.55}),y++}}this.root.position.set(0,-.24,0)}root=new H;headGroup=new H;corePrism;coreWorldPos=new p;petals=[];sepals=[];leaves=[];stemMaterial;foliageMaterial;coreMaterial;phase=0;phaseElapsed=0;stemGrow=.08;currentBaseY=-.22;tiltX=0;tiltZ=0;targetTiltX=0;targetTiltZ=0;userYaw=0;targetUserYaw=0;autoSpinAngle=0;pulseExcite=0;setPhase(e){this.phase=e,this.phaseElapsed=0}triggerPulseExcite(e=1){this.pulseExcite=Math.min(1.2,this.pulseExcite+e*.75)}setInteractiveTilt(e,t){this.targetTiltZ=-e*.15,this.targetTiltX=t*.13}addUserRotation(e){this.targetUserYaw+=e}getPetalTipWorldPositions(){this.root.updateWorldMatrix(!0,!0);const e=[];for(const t of this.petals){const s=t.tipLocal.clone();t.pivot.localToWorld(s),e.push(s)}return e}getCoreScreenPosition(e){return this.corePrism.getWorldPosition(this.coreWorldPos),this.coreWorldPos.clone().project(e)}update(e,t,s){this.phaseElapsed+=e;const o=1-Math.exp(-7.5*e),i=1-Math.exp(-3.4*e),a=1-Math.exp(-1.9*e);this.pulseExcite*=Math.exp(-3.4*e);const c=this.phase>=1?1:.12;this.stemGrow+=(c-this.stemGrow)*(1-Math.exp(-2.1*e)),this.stemMaterial.uniforms.uGrowProgress.value=this.stemGrow,this.foliageMaterial.uniforms.uGrowProgress.value=this.stemGrow,this.currentBaseY+=(-.24-this.currentBaseY)*a,this.root.position.y=this.currentBaseY,this.headGroup.position.y=.06+Math.sin(t*(this.phase>=2?1:.72))*.018;const r=this.phase===0?.07:this.phase===1?.13:.19;this.autoSpinAngle+=e*r,this.userYaw+=(this.targetUserYaw-this.userYaw)*o,this.tiltX+=(this.targetTiltX-this.tiltX)*i,this.tiltZ+=(this.targetTiltZ-this.tiltZ)*i;const n=this.phase>=2?.34:.22;this.root.rotation.x=n+this.tiltX,this.root.rotation.z=this.tiltZ,this.root.rotation.y=this.autoSpinAngle+this.userYaw;for(const l of this.leaves){const g=this.phase>=1&&this.phaseElapsed>=l.delay,P=g||this.phase>=2?l.openTilt:l.closedTilt,y=g||this.phase>=2?l.openScale:l.closedScale;l.currentTilt+=(P-l.currentTilt)*i,l.currentScale+=(y-l.currentScale)*i;const f=Math.sin(t*1.5+l.delay*10)*.02*(this.phase>=1?1:0);l.pivot.rotation.x=l.currentTilt+f,l.pivot.scale.setScalar(l.currentScale)}for(const l of this.sepals){const g=this.phase>=1&&this.phaseElapsed>=l.delay,P=this.phase>=2?l.openTilt*1.05:g?l.openTilt*.78:l.closedTilt;l.currentTilt+=(P-l.currentTilt)*i,l.pivot.rotation.x=l.currentTilt}for(const l of this.petals){let g=l.closedTilt;this.phase===1?g=l.awakenTilt:this.phase===2?g=this.phaseElapsed>=l.staggerDelay?l.bloomTilt:l.awakenTilt:this.phase>=3&&(g=l.radianceTilt);const P=1-Math.exp(-(this.phase===2?2.6:3.2)*e);l.currentTilt+=(g-l.currentTilt)*P;const y=this.phase>=2?.02:.008,f=Math.sin(t*1.4+l.breathPhase)*y,m=this.pulseExcite*.042*(.35+l.tier*.14),w=s*.08*(.3+l.tier*.14);l.pivot.rotation.x=l.currentTilt+f+m+w,l.pivot.rotation.z=l.baseRoll+Math.cos(t*1.05+l.breathPhase)*.01}this.corePrism.rotation.y=-t*.75;const d=.92+Math.sin(t*2.8)*.06+this.pulseExcite*.14+s*.25;this.corePrism.scale.setScalar(d);const h=this.phase===0?.22:this.phase===1?.58:.85;this.coreMaterial.color.setRGB(h*.88+s*.12,h*.04,h*.14),this.corePrism.getWorldPosition(this.coreWorldPos),this.sharedUniforms.uCorePos.value.copy(this.coreWorldPos);const u=this.phase===0?.12:this.phase===1?.45:this.phase===2?.78:.95;this.sharedUniforms.uCoreIntensity.value+=(u+this.pulseExcite*.35+s*.65-this.sharedUniforms.uCoreIntensity.value)*o}}const et=`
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
`,tt=`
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
`;class st{constructor(e){this.sharedUniforms=e,this.containerEl=document.getElementById("living-text"),this.leadEl=document.getElementById("living-lead"),this.nameEl=document.getElementById("living-name"),this.buildVectorLetters();const t=160;this.sparkPositions=new Float32Array(t*3),this.sparkSizes=new Float32Array(t),this.sparkAlphas=new Float32Array(t);const s=new Float32Array(t*3),o=E.colors,i=new S(o.neonCrimson),a=new S(o.neonRose);for(let c=0;c<t;c++){const r=this.letters.length>0?c%this.letters.length:0,n=this.letters[r]?.delay??.2;this.sparks.push({start:new p(0,.2,0),control:new p(0,.8,.35),targetWorld:new p(0,1.4,.35),currentWorld:new p(0,.2,0),delay:Math.max(0,n-.52)+Math.random()*.28,duration:.72+Math.random()*.35,size:1.8+Math.random()*2.1,letterIndex:r});const d=i.clone().lerp(a,Math.random());s[c*3]=d.r,s[c*3+1]=d.g,s[c*3+2]=d.b,this.sparkSizes[c]=this.sparks[c].size,this.sparkAlphas[c]=0}this.sparkGeometry=new Q,this.sparkGeometry.setAttribute("position",new B(this.sparkPositions,3)),this.sparkGeometry.setAttribute("aSize",new B(this.sparkSizes,1)),this.sparkGeometry.setAttribute("aAlpha",new B(this.sparkAlphas,1)),this.sparkGeometry.setAttribute("aColor",new B(s,3)),this.sparkMaterial=new F({uniforms:{uPixelRatio:{value:Math.min(window.devicePixelRatio||1,2)}},vertexShader:et,fragmentShader:tt,transparent:!0,depthWrite:!1,blending:_}),this.sparkPoints=new fe(this.sparkGeometry,this.sparkMaterial),this.sparkPoints.frustumCulled=!1}containerEl;leadEl;nameEl;letters=[];sparks=[];sparkGeometry;sparkPositions;sparkSizes;sparkAlphas;sparkMaterial;sparkPoints;active=!1;emergeTime=0;swayX=0;swayY=0;targetSwayX=0;targetSwayY=0;pulseWaveTime=-10;pulseOriginNormX=.5;fingerClientX=-9999;fingerClientY=-9999;fingerActive=!1;raycaster=new ge;textPlane=new ve(new p(0,0,1),-.35);getSparkObject(){return this.sparkPoints}setPixelRatio(e){this.sparkMaterial.uniforms.uPixelRatio.value=e}buildVectorLetters(){if(!this.leadEl||!this.nameEl)return;this.leadEl.innerHTML="",this.nameEl.innerHTML="",this.letters.length=0;const e=(t,s,o,i)=>{const a=Array.from(s),c=(a.length-1)*.5;a.forEach((r,n)=>{const d=document.createElement("span");d.className="living-char",d.textContent=r===" "?" ":r,t.appendChild(d);const h=Math.abs(n-c)/Math.max(c,1);this.letters.push({el:d,isName:o,delay:i+h*.42+n*.025,centerX:window.innerWidth*.5,centerY:window.innerHeight*.2,reveal:0,currentGlow:0,wavePhase:n*.55+(o?1.2:0)})})};e(this.leadEl,E.messageLead,!1,.48),e(this.nameEl,E.messageName,!0,.72),this.measureLetterCenters()}measureLetterCenters(){for(const e of this.letters){const t=e.el.getBoundingClientRect();e.centerX=t.left+t.width*.5,e.centerY=t.top+t.height*.5}}async refreshAfterFontsReady(){if("fonts"in document){try{await document.fonts.ready}catch{return}this.measureLetterCenters()}}emergeFromPetals(e,t){if(this.active)return;this.active=!0,this.emergeTime=0,this.measureLetterCenters(),this.containerEl?.setAttribute("aria-hidden","false"),this.containerEl?.classList.add("revealed");const s=new p;t.getWorldDirection(s),this.textPlane.setFromNormalAndCoplanarPoint(s.negate(),new p(0,1.3,.35));const o=new p(0,.25,0),i=new p,a=new L;for(let c=0;c<this.sparks.length;c++){const r=this.sparks[c],n=e.length>0?e[c%e.length]:o;r.start.copy(n);const d=this.letters[r.letterIndex];d&&(a.set(d.centerX/Math.max(window.innerWidth,1)*2-1,-(d.centerY/Math.max(window.innerHeight,1))*2+1),this.raycaster.setFromCamera(a,t),this.raycaster.ray.intersectPlane(this.textPlane,i)&&r.targetWorld.copy(i));const h=c/this.sparks.length*Math.PI*3,u=.22+Math.random()*.28;r.control.set((r.start.x+r.targetWorld.x)*.5+Math.cos(h)*u,(r.start.y+r.targetWorld.y)*.5+.12,(r.start.z+r.targetWorld.z)*.5+Math.sin(h)*u*.6+.22),r.currentWorld.copy(r.start)}}triggerRipple(e){this.active&&(this.pulseWaveTime=0,this.pulseOriginNormX=X.clamp(e/Math.max(window.innerWidth,1),0,1))}setFingerScreen(e,t,s){this.fingerClientX=e,this.fingerClientY=t,this.fingerActive=s}setInteractiveSway(e,t){this.targetSwayX=e,this.targetSwayY=t}update(e,t){if(!this.active)return;this.emergeTime+=e,this.pulseWaveTime>=0&&this.pulseWaveTime<2&&(this.pulseWaveTime+=e);const s=1-Math.exp(-4.2*e);if(this.swayX+=(this.targetSwayX-this.swayX)*s,this.swayY+=(this.targetSwayY-this.swayY)*s,this.containerEl){const r=Math.sin(t*.78)*3.2+this.swayX*14,n=Math.cos(t*.92)*2.6-this.swayY*9,d=this.swayX*11,h=this.swayY*7;this.containerEl.style.transform=`translate3d(calc(-50% + ${r.toFixed(2)}px), ${n.toFixed(2)}px, 0) perspective(880px) rotateX(${h.toFixed(2)}deg) rotateY(${d.toFixed(2)}deg)`}const o=this.sharedUniforms.uFingerIntensity.value,i=1-Math.exp(-10*e),a=Math.max(window.innerWidth,1);for(let r=0;r<this.letters.length;r++){const n=this.letters[r],d=X.clamp((this.emergeTime-n.delay)/.78,0,1);n.reveal=1-Math.pow(1-d,3);let h=0;if(this.fingerActive||o>.15){const w=this.fingerClientX-n.centerX,b=this.fingerClientY-n.centerY,T=Math.hypot(w,b);h=Math.exp(-(T*T)/24025)*Math.min(o,1)}let u=0;if(this.pulseWaveTime>=0&&this.pulseWaveTime<1.5){const w=n.centerX/a,b=this.pulseWaveTime*1.35,T=Math.abs(Math.abs(w-this.pulseOriginNormX)-b*.65);u=Math.exp(-T*T*55)*Math.max(0,1-this.pulseWaveTime/1.35)}const l=Math.min(1,h*1.1+u*.95);n.currentGlow+=(l-n.currentGlow)*i;const g=Math.sin(t*1.55+n.wavePhase)*1.6*n.reveal,P=(1-n.reveal)*18,y=-n.currentGlow*3.4,f=.93+.07*n.reveal+n.currentGlow*.045;n.el.style.opacity=`${(n.reveal*(n.isName?.96:.84)).toFixed(3)}`,n.el.style.transform=`translate3d(0, ${(P+g+y).toFixed(2)}px, 0) scale(${f.toFixed(3)})`;const m=n.currentGlow;if(n.isName){const w=Math.round(255),b=Math.round(212-m*125),T=Math.round(220-m*115);n.el.style.color=`rgb(${w}, ${b}, ${T})`;const M=(6+m*8).toFixed(1),C=(.45+m*.5).toFixed(2);n.el.style.textShadow=`0 0 ${M}px rgba(255, 14, 46, ${C}), 0 0 18px rgba(190, 0, 28, ${(.28+m*.36).toFixed(2)})`}else{const w=Math.round(255),b=Math.round(186-m*90),T=Math.round(198-m*95);n.el.style.color=`rgb(${w}, ${b}, ${T})`;const M=(.35+m*.5).toFixed(2);n.el.style.textShadow=`0 0 ${(5+m*6).toFixed(1)}px rgba(255, 14, 46, ${M})`}}let c=!1;for(let r=0;r<this.sparks.length;r++){const n=this.sparks[r],d=(this.emergeTime-n.delay)/n.duration;if(d<=0||d>=1.05){this.sparkAlphas[r]=0;continue}c=!0;const h=Math.min(d,1),u=h<.5?4*h*h*h:1-Math.pow(-2*h+2,3)/2,l=1-u;n.currentWorld.set(l*l*n.start.x+2*l*u*n.control.x+u*u*n.targetWorld.x,l*l*n.start.y+2*l*u*n.control.y+u*u*n.targetWorld.y,l*l*n.start.z+2*l*u*n.control.z+u*u*n.targetWorld.z),this.sparkAlphas[r]=Math.sin(h*Math.PI)*.85,this.sparkPositions[r*3]=n.currentWorld.x,this.sparkPositions[r*3+1]=n.currentWorld.y,this.sparkPositions[r*3+2]=n.currentWorld.z}(c||this.emergeTime<2.8)&&(this.sparkGeometry.attributes.position.needsUpdate=!0,this.sparkGeometry.attributes.aAlpha.needsUpdate=!0)}}const it=`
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
`,ot=`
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
`,at=`
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`,rt=`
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
`;class nt{constructor(e){this.sharedUniforms=e;const t=E.colors,s=this.ambientCount+this.burstCount;this.positions=new Float32Array(s*3),this.sizes=new Float32Array(s),this.alphas=new Float32Array(s),this.colors=new Float32Array(s*3);const o=new S(11010072),i=new S(15073312),a=new S(16716846);for(let r=0;r<s;r++){const n=r>=this.ambientCount,d=.48+Math.random()*2.25,h=Math.random()*Math.PI*2,u=-2.15+Math.random()*4.55,l=new p(Math.cos(h)*d,u,Math.sin(h)*d*.85);this.motes.push({pos:l.clone(),vel:new p,home:l,phase:Math.random()*Math.PI*2,baseSize:n?2.6+Math.random()*2.2:1.85+Math.random()*1.85,burstLife:0,isBurst:n});const g=Math.random(),P=g<.32?o:g<.72?i:a;this.colors[r*3]=P.r,this.colors[r*3+1]=P.g,this.colors[r*3+2]=P.b,this.sizes[r]=this.motes[r].baseSize,this.alphas[r]=0}this.geometry=new Q,this.geometry.setAttribute("position",new B(this.positions,3)),this.geometry.setAttribute("aSize",new B(this.sizes,1)),this.geometry.setAttribute("aAlpha",new B(this.alphas,1)),this.geometry.setAttribute("aColor",new B(this.colors,3)),this.moteMat=new F({uniforms:{uPixelRatio:{value:Math.min(window.devicePixelRatio||1,2)}},vertexShader:it,fragmentShader:ot,transparent:!0,depthWrite:!1,blending:_});const c=new fe(this.geometry,this.moteMat);c.frustumCulled=!1,this.group.add(c),this.fingerHaloMat=new F({uniforms:{uIntensity:{value:0},uTime:e.uTime,uPrimary:{value:new S(t.fingerLight)}},vertexShader:at,fragmentShader:rt,transparent:!0,depthWrite:!1,depthTest:!1,blending:_}),this.fingerHalo=new D(new pe(1.15,1.15),this.fingerHaloMat),this.fingerHalo.renderOrder=20,this.group.add(this.fingerHalo)}group=new H;motes=[];geometry;positions;sizes;alphas;colors;moteMat;ambientCount=340;burstCount=170;burstCursor=0;fingerHalo;fingerHaloMat;setPixelRatio(e){this.moteMat.uniforms.uPixelRatio.value=e}emitBurst(e,t=34,s=1.6){for(let o=0;o<t;o++){const i=this.ambientCount+this.burstCursor%this.burstCount;this.burstCursor++;const a=this.motes[i];a.pos.copy(e);const c=Math.random()*Math.PI*2,r=Math.acos(2*Math.random()-1),n=s*(.45+Math.random()*.9);a.vel.set(Math.sin(r)*Math.cos(c)*n,Math.abs(Math.cos(r))*n*.8+.3,Math.sin(r)*Math.sin(c)*n),a.burstLife=1}}update(e,t,s){const o=this.sharedUniforms.uFingerPos.value,i=this.sharedUniforms.uFingerIntensity.value,a=this.sharedUniforms.uAwakeness.value,c=this.sharedUniforms.uPulseStrength.value;this.fingerHalo.position.copy(o),this.fingerHalo.quaternion.copy(s.quaternion);const r=i<.015?0:i*.46;this.fingerHaloMat.uniforms.uIntensity.value=r;const n=Math.exp(-3.1*e),d=Math.exp(-2.1*e);for(let h=0;h<this.motes.length;h++){const u=this.motes[h];if(u.isBurst){if(u.burstLife<=0){this.alphas[h]=0;continue}u.burstLife=Math.max(0,u.burstLife-e*.78),u.vel.multiplyScalar(d),u.vel.y+=.2*e,u.pos.addScaledVector(u.vel,e),this.alphas[h]=Math.pow(u.burstLife,1.4)*.88,this.sizes[h]=u.baseSize*(.6+.45*u.burstLife)}else{const l=u.home.x+Math.cos(t*.34+u.phase)*.16,g=u.home.y+Math.sin(t*.46+u.phase*1.3)*.2,P=u.home.z+Math.sin(t*.28+u.phase)*.14;u.vel.x+=(l-u.pos.x)*1.15*e,u.vel.y+=(g-u.pos.y)*1.15*e,u.vel.z+=(P-u.pos.z)*1.15*e;let y=0;if(i>.05){const w=o.x-u.pos.x,b=o.y-u.pos.y,T=o.z-u.pos.z,M=w*w+b*b+T*T;if(M<4&&M>.04){const C=Math.sqrt(M),k=1/(.38+M)*i*2.1;u.vel.x+=(w/C*k-b/C*k*.26)*e,u.vel.y+=(b/C*k+w/C*k*.26)*e,u.vel.z+=T/C*k*.65*e,y=Math.exp(-M*.9)*i}}u.vel.multiplyScalar(n),u.pos.addScaledVector(u.vel,e);const f=.45+.55*Math.sin(t*2.4+u.phase*2.2),m=.06+.34*a;this.alphas[h]=Math.min(.92,(m+y*.55+c*.2)*(.4+.6*f)),this.sizes[h]=u.baseSize*(.8+.3*f+y*.35)}this.positions[h*3]=u.pos.x,this.positions[h*3+1]=u.pos.y,this.positions[h*3+2]=u.pos.z}this.geometry.attributes.position.needsUpdate=!0,this.geometry.attributes.aAlpha.needsUpdate=!0,this.geometry.attributes.aSize.needsUpdate=!0}}class lt{ctx=null;masterGain=null;delayLeft=null;delayRight=null;padGain=null;padFilter=null;muted=!1;initialized=!1;lastGlideChimeAt=0;shimmerNotes=[587.33,659.25,739.99,880,987.77,1174.66,1318.51,1479.98];unlock(){if(!this.ctx){const e=window.AudioContext||window.webkitAudioContext;if(!e)return;this.ctx=new e,this.buildGraph(this.ctx),this.initialized=!0}this.ctx&&this.ctx.state==="suspended"&&this.ctx.resume()}isMuted(){return this.muted}toggleMute(){if(this.muted=!this.muted,this.ctx&&this.masterGain){const e=this.ctx.currentTime;this.masterGain.gain.cancelScheduledValues(e),this.masterGain.gain.setTargetAtTime(this.muted?0:.72,e,.06)}return this.muted}buildGraph(e){const t=e.createGain();t.gain.value=this.muted?0:.72;const s=e.createDynamicsCompressor();s.threshold.value=-16,s.knee.value=18,s.ratio.value=3.5,t.connect(s),s.connect(e.destination),this.masterGain=t;const o=e.createDelay(1),i=e.createDelay(1);o.delayTime.value=.28,i.delayTime.value=.41;const a=e.createGain(),c=e.createGain();a.gain.value=.36,c.gain.value=.32;const r=e.createBiquadFilter();r.type="lowpass",r.frequency.value=3400;const n=e.createGain();n.gain.value=.34,o.connect(a),a.connect(i),i.connect(c),c.connect(r),r.connect(o),o.connect(n),i.connect(n),n.connect(t),this.delayLeft=o,this.delayRight=i;const d=e.createBiquadFilter();d.type="lowpass",d.frequency.value=260,d.Q.value=1.2;const h=e.createGain();h.gain.value=1e-4;const u=[146.83,220,293.66];for(let l=0;l<u.length;l++){const g=e.createOscillator();g.type=l===0?"sine":"triangle",g.frequency.value=u[l],g.detune.value=(l-1)*5.5;const P=e.createGain();P.gain.value=l===0?.45:.22,g.connect(P),P.connect(d),g.start()}d.connect(h),h.connect(t),this.padFilter=d,this.padGain=h}playBell(e,t,s,o,i=2){if(!this.ctx||!this.masterGain||!this.delayLeft||!this.delayRight||this.muted)return;const a=this.ctx,c=a.currentTime+t,r=a.createOscillator();r.type="sine",r.frequency.setValueAtTime(e,c);const n=a.createOscillator();n.type="sine",n.frequency.setValueAtTime(e*i,c);const d=a.createGain();d.gain.setValueAtTime(e*.55,c),d.gain.exponentialRampToValueAtTime(1,c+o*.45);const h=a.createOscillator();h.type="sine",h.frequency.setValueAtTime(e*3.004,c);const u=a.createGain();u.gain.setValueAtTime(s*.16,c),u.gain.exponentialRampToValueAtTime(1e-4,c+o*.35);const l=a.createGain();l.gain.setValueAtTime(1e-4,c),l.gain.linearRampToValueAtTime(s,c+.018),l.gain.exponentialRampToValueAtTime(1e-4,c+o),n.connect(d),d.connect(r.frequency),r.connect(l),h.connect(u),u.connect(l),l.connect(this.masterGain),l.connect(this.delayLeft),u.connect(this.delayRight),r.start(c),n.start(c),h.start(c);const g=c+o+.05;r.stop(g),n.stop(g),h.stop(g)}playNeonSubPulse(e,t,s){if(!this.ctx||!this.masterGain||this.muted)return;const o=this.ctx,i=o.currentTime,a=o.createOscillator();a.type="sine",a.frequency.setValueAtTime(e*1.35,i),a.frequency.exponentialRampToValueAtTime(e,i+.25);const c=o.createGain();c.gain.setValueAtTime(1e-4,i),c.gain.linearRampToValueAtTime(t,i+.04),c.gain.exponentialRampToValueAtTime(1e-4,i+s),a.connect(c),c.connect(this.masterGain),a.start(i),a.stop(i+s+.05)}playPhase1Awaken(){if(this.unlock(),!this.initialized||!this.ctx)return;const e=this.ctx.currentTime;this.padGain&&this.padFilter&&(this.padGain.gain.setTargetAtTime(.065,e,.9),this.padFilter.frequency.setTargetAtTime(420,e,1.1)),this.playNeonSubPulse(73.42,.22,1.4),this.playBell(440,0,.16,2.2,2),this.playBell(587.33,.14,.15,2.5,2),this.playBell(739.99,.3,.13,2.7,2.5)}playPhase2Bloom(){if(this.unlock(),!this.initialized||!this.ctx)return;const e=this.ctx.currentTime;this.padGain&&this.padFilter&&(this.padGain.gain.setTargetAtTime(.095,e,.8),this.padFilter.frequency.setTargetAtTime(740,e,1)),this.playNeonSubPulse(98,.2,1.6),[587.33,739.99,880,1174.66,1318.51].forEach((s,o)=>{this.playBell(s,o*.095,.14-o*.012,2.6,2)})}playPhase3Reveal(){if(this.unlock(),!this.initialized||!this.ctx)return;const e=this.ctx.currentTime;this.padGain&&this.padFilter&&(this.padGain.gain.setTargetAtTime(.115,e,1),this.padFilter.frequency.setTargetAtTime(1120,e,1.4)),this.playNeonSubPulse(73.42,.24,2.2),[587.33,659.25,739.99,880,1108.73,1318.51,1479.98].forEach((s,o)=>{this.playBell(s,o*.11,.12,3.6,o%2===0?2:3)})}playTapPulse(e){if(this.unlock(),!this.initialized||!this.ctx)return;const t=Math.min(this.shimmerNotes.length-1,Math.max(0,Math.floor((e*.5+.5)*this.shimmerNotes.length))),s=this.shimmerNotes[t];this.playNeonSubPulse(110,.1,.55),this.playBell(s,0,.11,1.85,2),t+2<this.shimmerNotes.length&&this.playBell(this.shimmerNotes[t+2],.075,.065,1.65,3)}playGlideSparkle(e){if(!this.initialized||!this.ctx||this.muted)return;const t=performance.now();if(t-this.lastGlideChimeAt<230)return;this.lastGlideChimeAt=t;const s=Math.min(this.shimmerNotes.length-1,Math.max(0,Math.floor((e*.5+.5)*this.shimmerNotes.length)));this.playBell(this.shimmerNotes[s]*2,0,.032,.95,2)}playSecretReveal(){if(this.unlock(),!this.initialized||!this.ctx)return;[880,1108.73,1318.51,1760].forEach((t,s)=>{this.playBell(t,s*.08,.11,3.2,2.5)})}}class ct{constructor(e,t,s,o){this.domElement=e,this.camera=t,this.sharedUniforms=s,this.callbacks=o,this.holdRingEl=document.getElementById("hold-ring"),this.holdProgressEl=document.getElementById("hold-progress"),this.domElement.addEventListener("pointerdown",this.handlePointerDown,{passive:!1}),window.addEventListener("pointermove",this.handlePointerMove,{passive:!0}),window.addEventListener("pointerup",this.handlePointerUp,{passive:!0}),window.addEventListener("pointercancel",this.handlePointerUp,{passive:!0})}phase=0;holdCharge=0;isSecretOpen=!1;pointerActive=!1;activePointerId=null;lastClientX=0;lastClientY=0;totalDragDist=0;lastPhaseAdvanceTime=-10;holdDuration=0;holdingCore=!1;ndc=new L(0,0);targetLightPos=new p(0,.45,1.5);currentLightPos=new p(0,.45,1.5);targetLightIntensity=0;currentLightIntensity=0;lingerTimer=0;pulseRadius=10;pulseStrength=0;raycaster=new ge;lightPlane=new ve(new p(0,0,1),-.95);hitPoint=new p;holdRingEl;holdProgressEl;ringCircumference=2*Math.PI*28;closeSecret(){this.isSecretOpen=!1,this.holdDuration=0,this.holdCharge=0,this.holdingCore=!1,this.updateHoldRingVisual(0,0,0,!1)}screenToLightWorld(e,t){const s=this.domElement.getBoundingClientRect();this.ndc.x=(e-s.left)/s.width*2-1,this.ndc.y=-((t-s.top)/s.height)*2+1;const o=new p;return this.camera.getWorldDirection(o),this.lightPlane.setFromNormalAndCoplanarPoint(o.negate(),new p(0,.25,.92)),this.raycaster.setFromCamera(this.ndc,this.camera),this.raycaster.ray.intersectPlane(this.lightPlane,this.hitPoint)?this.hitPoint.clone():new p(this.ndc.x*1.6,this.ndc.y*1.9,1)}triggerPulseAt(e,t=1){this.sharedUniforms.uPulseOrigin.value.copy(e),this.pulseRadius=.05,this.pulseStrength=t}hapticTap(e=14){if("vibrate"in navigator&&typeof navigator.vibrate=="function")try{navigator.vibrate(e)}catch{}}handlePointerDown=e=>{if(this.isSecretOpen||this.activePointerId!==null)return;this.activePointerId=e.pointerId,this.pointerActive=!0,this.lastClientX=e.clientX,this.lastClientY=e.clientY,this.totalDragDist=0,this.holdDuration=0;const t=this.screenToLightWorld(e.clientX,e.clientY);if(this.targetLightPos.copy(t),this.currentLightIntensity<.08&&this.currentLightPos.copy(t),this.targetLightIntensity=1.05,this.lingerTimer=.06,this.phase>=3){const i=this.callbacks.getCoreScreenNdc(),a=Math.hypot(this.ndc.x-i.x,this.ndc.y-i.y);this.holdingCore=a<.36}else this.holdingCore=!1;const s=performance.now()*.001;this.phase<3&&s-this.lastPhaseAdvanceTime>=E.interaction.phaseCooldownSec?(this.phase+=1,this.lastPhaseAdvanceTime=s,this.triggerPulseAt(t,1),this.hapticTap(this.phase===3?28:16),this.callbacks.onPhaseAdvance(this.phase,t,e.clientX)):(this.triggerPulseAt(t,.78),this.hapticTap(10),this.callbacks.onPulseTap(t,this.ndc.y,e.clientX)),this.callbacks.onFingerMove(this.ndc.x,this.ndc.y,0,!1,e.clientX,e.clientY,!0)};handlePointerMove=e=>{if(this.isSecretOpen||!this.pointerActive||e.pointerId!==this.activePointerId)return;const t=e.clientX-this.lastClientX,s=e.clientY-this.lastClientY;this.totalDragDist+=Math.hypot(t,s),this.lastClientX=e.clientX,this.lastClientY=e.clientY,this.totalDragDist>26&&(this.holdingCore=!1);const o=this.screenToLightWorld(e.clientX,e.clientY);this.targetLightPos.copy(o),this.targetLightIntensity=1.12,this.lingerTimer=.06;const i=t/Math.max(window.innerWidth,320)*Math.PI*1.45;this.callbacks.onFingerMove(this.ndc.x,this.ndc.y,i,!0,e.clientX,e.clientY,!0)};handlePointerUp=e=>{e.pointerId===this.activePointerId&&(this.activePointerId=null,this.pointerActive=!1,this.holdingCore=!1,this.holdDuration=0,this.updateHoldRingVisual(0,0,0,!1),this.callbacks.onFingerMove(0,0,0,!1,this.lastClientX,this.lastClientY,!1))};updateHoldRingVisual(e,t,s,o){if(!this.holdRingEl||!this.holdProgressEl)return;if(!o){this.holdRingEl.classList.remove("active"),this.holdProgressEl.style.strokeDashoffset=`${this.ringCircumference}`;return}this.holdRingEl.style.left=`${e}px`,this.holdRingEl.style.top=`${t}px`,this.holdRingEl.classList.add("active");const i=this.ringCircumference*(1-X.clamp(s,0,1));this.holdProgressEl.style.strokeDashoffset=`${i}`}update(e){const t=1-Math.exp(-26*e),s=1-Math.exp(-(this.pointerActive?15:8.5)*e);if(this.pointerActive||(this.lingerTimer>0?this.lingerTimer-=e:this.targetLightIntensity=0),this.currentLightPos.lerp(this.targetLightPos,t),this.currentLightIntensity+=(this.targetLightIntensity-this.currentLightIntensity)*s,!this.pointerActive&&this.currentLightIntensity<.004&&(this.currentLightIntensity=0),this.sharedUniforms.uFingerPos.value.copy(this.currentLightPos),this.sharedUniforms.uFingerIntensity.value=this.currentLightIntensity,this.pulseStrength>.002?(this.pulseRadius+=e*3.85,this.pulseStrength*=Math.exp(-2.15*e)):this.pulseStrength=0,this.sharedUniforms.uPulseRadius.value=this.pulseRadius,this.sharedUniforms.uPulseStrength.value=this.pulseStrength,this.pointerActive&&this.holdingCore&&this.phase>=3&&!this.isSecretOpen){this.holdDuration+=e;const o=this.holdDuration/E.interaction.secretHoldDurationSec;if(this.holdCharge=X.clamp(o,0,1),this.holdDuration>.18){const i=(this.holdDuration-.18)/(E.interaction.secretHoldDurationSec-.18);this.updateHoldRingVisual(this.lastClientX,this.lastClientY,i,!0)}this.holdCharge>=1&&(this.isSecretOpen=!0,this.holdingCore=!1,this.pointerActive=!1,this.activePointerId=null,this.updateHoldRingVisual(0,0,0,!1),this.hapticTap(32),this.callbacks.onSecretReveal())}else this.holdCharge*=Math.exp(-6*e);this.sharedUniforms.uHoldCharge.value=this.holdCharge}}function ht(){const v=document.getElementById("scene"),e=document.getElementById("prompt"),t=e?.querySelector(".prompt-text"),s=document.getElementById("phase-dots"),o=Array.from(document.querySelectorAll(".phase-diamond")),i=document.getElementById("audio-toggle"),a=document.getElementById("secret-veil"),c=document.getElementById("secret-text");c&&(c.textContent=E.secretMessage);const r=new Ce({canvas:v,antialias:!0,powerPreference:"high-performance",alpha:!1,stencil:!1});r.setClearColor(E.colors.background,1),r.toneMapping=Re,r.toneMappingExposure=.96,r.outputColorSpace=Ae;let n=Math.min(window.devicePixelRatio||1,E.interaction.maxDpr);r.setPixelRatio(n),r.setSize(window.innerWidth,window.innerHeight,!1);const d=new Ee;d.background=new S(E.colors.background),d.fog=new ke(E.colors.background,.048);const h=new Le(42,window.innerWidth/window.innerHeight,.1,40);h.position.set(0,.08,4.9);const u=new O(Math.floor(window.innerWidth*n),Math.floor(window.innerHeight*n),{type:Y,samples:4}),l=new He(r,u);l.setPixelRatio(n),l.setSize(window.innerWidth,window.innerHeight);const g=new Ie(d,h);l.addPass(g);const P=new V(new L(window.innerWidth,window.innerHeight),.16,.16,.96);l.addPass(P);const y=Ue(),f=new Je(y),m=new st(y),w=new nt(y),b=new lt;d.add(f.root),d.add(m.getSparkObject()),d.add(w.group),w.setPixelRatio(n),m.setPixelRatio(n),m.refreshAfterFontsReady();const T=new p(0,.08,5.2),M=new p(0,.08,5.2),C=new p(0,.02,0),k=new p(0,.02,0);let G=0,z=0,U=0,j=0;function K(x){const R=window.innerWidth/Math.max(window.innerHeight,1);return R<.72?x*Math.pow(.72/Math.max(R,.4),.62):x}function ae(x){const A=window.innerWidth/Math.max(window.innerHeight,1)<.72?.14:0;x===0?(M.set(0,-.08,K(5.45)),k.set(0,-.42,0)):x===1?(M.set(0,-.14,K(5.9)),k.set(0,-.52,0)):x===2?(M.set(0,.22,K(5.65)),k.set(0,-.34,0)):(M.set(0,.24+A,K(6.1)),k.set(0,-.12+A*.4,0))}function xe(x){o.forEach(R=>{const A=Number(R.dataset.phase||"0");R.classList.toggle("active",A<=x)}),x>=1&&i?.classList.add("visible"),x===1&&t&&e?(t.textContent=E.prompts.phase1,e.classList.remove("hidden"),j=0):x===2&&t&&e?(t.textContent=E.prompts.phase2,e.classList.remove("hidden"),j=0):x>=3&&(e?.classList.add("hidden"),s?.classList.add("completed"))}const ee=new ct(v,h,y,{onPhaseAdvance:(x,R,A)=>{if(U=x,f.setPhase(x),f.triggerPulseExcite(x===2?1.1:.85),ae(x),xe(x),x===1)G=.86,z=.28,b.playPhase1Awaken(),w.emitBurst(R,32,1.45),w.emitBurst(new p(0,.1,0),28,1.2);else if(x===2)G=1,z=.65,b.playPhase2Bloom(),w.emitBurst(f.coreWorldPos.clone(),56,1.95),w.emitBurst(R,24,1.4);else if(x===3){G=1,z=.92,b.playPhase3Reveal(),w.emitBurst(f.coreWorldPos.clone(),68,2.15);const W=f.getPetalTipWorldPositions();m.emergeFromPetals(W,h),m.triggerRipple(A)}},onPulseTap:(x,R,A)=>{f.triggerPulseExcite(.65),w.emitBurst(x,26,1.35),m.triggerRipple(A),b.playTapPulse(R)},onFingerMove:(x,R,A,W,J,se,ce)=>{f.setInteractiveTilt(x,R),m.setInteractiveSway(x,R),m.setFingerScreen(J,se,ce),W&&(f.addUserRotation(A),U>=1&&Math.abs(A)>.014&&b.playGlideSparkle(x))},onSecretReveal:()=>{b.playSecretReveal(),w.emitBurst(f.coreWorldPos.clone(),46,1.85),a?.classList.add("open"),a?.setAttribute("aria-hidden","false")},getCoreScreenNdc:()=>f.getCoreScreenPosition(h)});a?.addEventListener("pointerdown",x=>{x.stopPropagation(),a.classList.remove("open"),a.setAttribute("aria-hidden","true"),ee.closeSecret()}),i?.addEventListener("pointerdown",x=>{x.stopPropagation()}),i?.addEventListener("click",x=>{x.stopPropagation();const R=b.toggleMute();i.classList.toggle("muted",R)});function re(){const x=window.innerWidth,R=window.innerHeight,A=x/Math.max(R,1);h.aspect=A,h.updateProjectionMatrix(),r.setPixelRatio(n),r.setSize(x,R,!1),l.setPixelRatio(n),l.setSize(x,R),P.resolution.set(x,R),w.setPixelRatio(n),m.setPixelRatio(n),m.measureLetterCenters(),ae(U)}window.addEventListener("resize",re),re(),T.copy(M),C.copy(k);let ne=performance.now(),I=0,te=0,Z=0;function le(x){requestAnimationFrame(le);const R=x-ne;ne=x;const A=Math.min(Math.max(R*.001,.001),.05);I+=A,te+=R,Z++,Z>=90&&(te/Z>12.5&&n>E.interaction.minDpr&&(n=Math.max(E.interaction.minDpr,n-.2),r.setPixelRatio(n),l.setPixelRatio(n),w.setPixelRatio(n),m.setPixelRatio(n)),te=0,Z=0),y.uTime.value=I;const W=1-Math.exp(-2.2*A);y.uAwakeness.value+=(G-y.uAwakeness.value)*W,y.uBloomEnergy.value+=(z-y.uBloomEnergy.value)*W,(U===1||U===2)&&(j+=A,j>4.2&&e?.classList.add("hidden")),ee.update(A),f.update(A,I,ee.holdCharge),w.update(A,I,h),m.update(A,I);const J=1-Math.exp(-2.4*A);T.lerp(M,J),C.lerp(k,J),h.position.set(T.x+Math.sin(I*.42)*.05,T.y+Math.cos(I*.36)*.035,T.z),h.lookAt(C);const se=y.uPulseStrength.value*.06;P.strength=.13+y.uBloomEnergy.value*.05+se,l.render()}requestAnimationFrame(le)}ht();
