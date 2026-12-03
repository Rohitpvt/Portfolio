import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';

const container = document.getElementById('hero-particles');
if (container) {
  const isMobile = window.innerWidth < 768;
  const CONFIG = {
    particleCount: isMobile ? 22000 : 120000,
    cameraZ: isMobile ? 38 : 28,
    bgColor: 0x030305,
  };

  const STATE = {
    hands: {
      active: false,
      left: { pos: new THREE.Vector3(-100, 0, 0), target: new THREE.Vector3(-100, 0, 0), state: 0 },
      right: { pos: new THREE.Vector3(100, 0, 0), target: new THREE.Vector3(100, 0, 0), state: 0 },
    },
    mode: 3,
    targetMode: 3,
    audioLevel: 0,
    time: 0,
    colorPalette: 0,
  };

  const getSize = () => ({
    w: container.clientWidth || window.innerWidth,
    h: container.clientHeight || window.innerHeight,
  });

  const { w: initW, h: initH } = getSize();

  const renderer = new THREE.WebGLRenderer({
    antialias: false,
    powerPreference: 'high-performance',
    alpha: false,
    stencil: false,
    depth: true,
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(initW, initH);
  renderer.toneMapping = THREE.CineonToneMapping;
  renderer.toneMappingExposure = isMobile ? 3.43 : 1.2;
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(CONFIG.bgColor, 0.015);
  scene.background = new THREE.Color(CONFIG.bgColor);

  const camera = new THREE.PerspectiveCamera(60, initW / initH, 0.1, 200);
  camera.position.z = CONFIG.cameraZ;

  const renderScene = new RenderPass(scene, camera);
  const bloomPass = new UnrealBloomPass(
    new THREE.Vector2(initW, initH),
    1.5,
    0.4,
    0.85
  );
  bloomPass.threshold = 0.1;
  bloomPass.strength = 1.0;
  bloomPass.radius = 0.8;

  const outputShader = {
    uniforms: {
      tDiffuse: { value: null },
      uTime: { value: 0 },
      uRGBShift: { value: 0.002 },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform sampler2D tDiffuse;
      uniform float uTime;
      uniform float uRGBShift;
      varying vec2 vUv;

      float random(vec2 p) {
        return fract(sin(dot(p.xy, vec2(12.9898, 78.233))) * 43758.5453);
      }

      void main() {
        vec2 uv = vUv;
        float dist = distance(uv, vec2(0.5));
        vec2 offset = (uv - 0.5) * dist * uRGBShift;

        float r = texture2D(tDiffuse, uv + offset).r;
        float g = texture2D(tDiffuse, uv).g;
        float b = texture2D(tDiffuse, uv - offset).b;

        vec3 color = vec3(r, g, b);
        float noise = (random(uv + uTime) - 0.5) * 0.04;
        color += noise;

        gl_FragColor = vec4(color, 1.0);
      }
    `,
  };

  const finalPass = new ShaderPass(outputShader);
  const composer = new EffectComposer(renderer);
  composer.addPass(renderScene);
  composer.addPass(bloomPass);
  composer.addPass(finalPass);

  const particleVertexShader = `
    uniform float uTime;
    uniform float uMode;
    uniform vec3 uHandLeft;
    uniform vec3 uHandRight;
    uniform float uHandLeftState;
    uniform float uHandRightState;
    uniform float uAudio;
    uniform float uCameraZ;

    attribute vec3 aRandom;
    attribute float aIndex;

    varying vec3 vColor;
    varying float vAlpha;

    vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
    vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
    vec4 permute(vec4 x) { return mod289(((x*34.0)+1.0)*x); }
    vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

    float snoise(vec3 v) {
      const vec2 C = vec2(1.0/6.0, 1.0/3.0);
      const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
      vec3 i  = floor(v + dot(v, C.yyy));
      vec3 x0 = v - i + dot(i, C.xxx);
      vec3 g = step(x0.yzx, x0.xyz);
      vec3 l = 1.0 - g;
      vec3 i1 = min(g.xyz, l.zxy);
      vec3 i2 = max(g.xyz, l.zxy);
      vec3 x1 = x0 - i1 + C.xxx;
      vec3 x2 = x0 - i2 + C.yyy;
      vec3 x3 = x0 - D.yyy;
      i = mod289(i);
      vec4 p = permute(permute(permute(
        i.z + vec4(0.0, i1.z, i2.z, 1.0))
        + i.y + vec4(0.0, i1.y, i2.y, 1.0))
        + i.x + vec4(0.0, i1.x, i2.x, 1.0));
      float n_ = 0.142857142857;
      vec3 ns = n_ * D.wyz - D.xzx;
      vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
      vec4 x_ = floor(j * ns.z);
      vec4 y_ = floor(j - 7.0 * x_);
      vec4 x = x_ * ns.x + ns.yyyy;
      vec4 y = y_ * ns.x + ns.yyyy;
      vec4 h = 1.0 - abs(x) - abs(y);
      vec4 b0 = vec4(x.xy, y.xy);
      vec4 b1 = vec4(x.zw, y.zw);
      vec4 s0 = floor(b0) * 2.0 + 1.0;
      vec4 s1 = floor(b1) * 2.0 + 1.0;
      vec4 sh = -step(h, vec4(0.0));
      vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
      vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
      vec3 p0 = vec3(a0.xy, h.x);
      vec3 p1 = vec3(a0.zw, h.y);
      vec3 p2 = vec3(a1.xy, h.z);
      vec3 p3 = vec3(a1.zw, h.w);
      vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2,p2), dot(p3,p3)));
      p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
      vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
      m = m * m;
      return 42.0 * dot(m*m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3)));
    }

    vec3 getPosSphere(float idx) {
      float phi = acos(clamp(-1.0 + (2.0 * idx) / ${CONFIG.particleCount}.0, -0.9999, 0.9999));
      float theta = sqrt(${CONFIG.particleCount}.0 * 3.1415926) * phi;
      float r = 12.0 + aRandom.x * 2.0;
      return vec3(r * sin(phi) * cos(theta), r * sin(phi) * sin(theta), r * cos(phi));
    }

    vec3 getPosTorus(float idx) {
      float t = idx * 0.1;
      float r = 10.0 + aRandom.y * 3.0;
      float tube = 3.0 + aRandom.x * 2.0;
      float angle = (idx / ${CONFIG.particleCount}.0) * 6.28 * 15.0;
      return vec3(
        (r + tube * cos(angle)) * cos(t),
        (r + tube * cos(angle)) * sin(t),
        tube * sin(angle)
      );
    }

    vec3 getPosLattice(float idx) {
      float size = 25.0;
      float stepVal = pow(${CONFIG.particleCount}.0, 1.0 / 3.0);
      float x = mod(idx, stepVal);
      float y = mod(floor(idx / stepVal), stepVal);
      float z = floor(idx / (stepVal * stepVal));
      return (vec3(x, y, z) / stepVal - 0.5) * size;
    }

    vec3 getPosVortex(float idx) {
      float r = (idx / ${CONFIG.particleCount}.0) * 18.0;
      float ang = r * 3.0;
      float h = (aRandom.x - 0.5) * 8.0 * (1.0 - r / 20.0);
      return vec3(r * cos(ang), r * sin(ang), h);
    }

    void main() {
      float t = uTime * 0.15;
      vec3 pos = vec3(0.0);

      float m = uMode;
      vec3 pSphere = getPosSphere(aIndex);
      vec3 pTorus = getPosTorus(aIndex);
      vec3 pLattice = getPosLattice(aIndex);
      vec3 pVortex = getPosVortex(aIndex);

      vec3 noiseBase = vec3(
        snoise(vec3(aIndex * 0.01, t * 0.2, 0.0)),
        snoise(vec3(aIndex * 0.01, 0.0, t * 0.2)),
        snoise(vec3(0.0, aIndex * 0.01, t * 0.2))
      );

      pSphere += noiseBase * 4.0;
      pTorus += noiseBase * 2.0;
      pLattice += noiseBase * 1.5;
      pVortex += noiseBase * 2.0;

      float c = cos(t * 0.3);
      float s = sin(t * 0.3);
      pTorus.xy = mat2(c, -s, s, c) * pTorus.xy;
      pTorus.xz = mat2(c, -s, s, c) * pTorus.xz;

      float va = t * 1.0 - length(pVortex.xy) * 0.2;
      float vc = cos(va);
      float vs = sin(va);
      pVortex.xy = mat2(vc, -vs, vs, vc) * pVortex.xy;

      if (m <= 0.0) pos = pSphere;
      else if (m <= 1.0) pos = mix(pSphere, pTorus, m);
      else if (m <= 2.0) pos = mix(pTorus, pLattice, m - 1.0);
      else if (m <= 3.0) pos = mix(pLattice, pVortex, m - 2.0);
      else pos = pVortex;

      pos *= (1.0 + uAudio * 0.4);

      if (uHandLeft.x > -90.0) {
        float d = distance(pos, uHandLeft);
        float influence = smoothstep(12.0, 0.0, d);
        if (uHandLeftState < 0.0) {
          pos = mix(pos, uHandLeft, influence * 0.3);
        } else {
          vec3 dir = length(pos - uHandLeft) > 0.001 ? normalize(pos - uHandLeft) : vec3(0.0, 1.0, 0.0);
          pos += dir * influence * 8.0;
        }
      }

      if (uHandRight.x < 90.0) {
        if (uHandRightState == 0.0) {
          // Mouse hover: project 3D particle onto z=0 view plane so Nebula, Torus & Lattice disperse as crisply as Vortex
          float depth = max(uCameraZ - pos.z, 4.0);
          vec2 projXY = pos.xy * (uCameraZ / depth);
          vec2 diff = projXY - uHandRight.xy;
          float d = length(diff);
          float influence = smoothstep(9.12, 0.0, d);
          vec2 xyDir = d > 0.001 ? normalize(diff) : vec2(0.0, 1.0);
          pos.xy += xyDir * influence * 6.08 * (depth / uCameraZ);
          pos.z += (aRandom.z - 0.5) * influence * 4.0;
        } else {
          // Webcam 3D hand tracking: use full 3D distance
          float d = distance(pos, uHandRight);
          float influence = smoothstep(12.0, 0.0, d);
          if (uHandRightState < 0.0) {
            pos = mix(pos, uHandRight, influence * 0.3);
          } else {
            vec3 dir = length(pos - uHandRight) > 0.001 ? normalize(pos - uHandRight) : vec3(0.0, 1.0, 0.0);
            pos += dir * influence * 8.0;
          }
        }
      }

      vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
      gl_PointSize = (1.5 + aRandom.y * 2.0 + uAudio * 5.0) * (30.0 / -mvPosition.z);
      gl_Position = projectionMatrix * mvPosition;

      float depthFade = smoothstep(60.0, 10.0, -mvPosition.z);
      vAlpha = depthFade * (0.2 + aRandom.z * 0.6);
      vColor = pos;
    }
  `;

  const particleFragmentShader = `
    uniform vec3 uColor1;
    uniform vec3 uColor2;
    varying vec3 vColor;
    varying float vAlpha;

    void main() {
      vec2 center = gl_PointCoord - 0.5;
      float dist = length(center);
      if (dist > 0.5) discard;

      float glow = 1.0 - smoothstep(0.0, 0.5, dist);
      glow = pow(max(glow, 0.0001), ${isMobile ? '0.85' : '1.5'});

      vec3 col = mix(uColor1, uColor2, smoothstep(-20.0, 20.0, vColor.x + vColor.y));
      gl_FragColor = vec4(col, min(1.0, vAlpha * glow * ${isMobile ? '3.6' : '1.0'}));
    }
  `;

  const geometry = new THREE.BufferGeometry();
  const indices = new Float32Array(CONFIG.particleCount);
  const randoms = new Float32Array(CONFIG.particleCount * 3);

  for (let i = 0; i < CONFIG.particleCount; i++) {
    indices[i] = i;
    randoms[i * 3] = Math.random();
    randoms[i * 3 + 1] = Math.random();
    randoms[i * 3 + 2] = Math.random();
  }

  geometry.setAttribute(
    'position',
    new THREE.BufferAttribute(new Float32Array(CONFIG.particleCount * 3).fill(0), 3)
  );
  geometry.setAttribute('aIndex', new THREE.BufferAttribute(indices, 1));
  geometry.setAttribute('aRandom', new THREE.BufferAttribute(randoms, 3));

  const palettes = [
    { c1: new THREE.Color('#818cf8'), c2: new THREE.Color('#2dd4bf') }, // Indigo / Teal (Default)
    { c1: new THREE.Color('#f472b6'), c2: new THREE.Color('#60a5fa') }, // Pink / Blue (Original)
    { c1: new THREE.Color('#fb923c'), c2: new THREE.Color('#e11d48') }, // Orange / Rose
  ];

  const material = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uMode: { value: 3 },
      uHandLeft: { value: new THREE.Vector3(-100, 0, 0) },
      uHandRight: { value: new THREE.Vector3(100, 0, 0) },
      uHandLeftState: { value: 0 },
      uHandRightState: { value: 0 },
      uAudio: { value: 0 },
      uCameraZ: { value: CONFIG.cameraZ },
      uColor1: { value: palettes[0].c1.clone() },
      uColor2: { value: palettes[0].c2.clone() },
    },
    vertexShader: particleVertexShader,
    fragmentShader: particleFragmentShader,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const points = new THREE.Points(geometry, material);
  scene.add(points);

  // --- AUDIO REACTIVITY ---
  let audioContext, analyser, dataArray;
  const setupAudio = async () => {
    const btn = document.getElementById('btn-audio');
    if (audioContext) {
      if (audioContext.state === 'running') {
        await audioContext.suspend();
        STATE.audioLevel = 0;
        material.uniforms.uAudio.value = 0;
        btn?.classList.remove('border-emerald-500/50', 'text-emerald-400');
      } else {
        await audioContext.resume();
        btn?.classList.add('border-emerald-500/50', 'text-emerald-400');
      }
      return;
    }
    try {
      audioContext = new (window.AudioContext || window.webkitAudioContext)();
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const source = audioContext.createMediaStreamSource(stream);
      analyser = audioContext.createAnalyser();
      analyser.fftSize = 64;
      analyser.smoothingTimeConstant = 0.8;
      source.connect(analyser);
      dataArray = new Uint8Array(analyser.frequencyBinCount);
      btn?.classList.add('border-emerald-500/50', 'text-emerald-400');
    } catch (e) {
      console.error('Audio permission denied:', e);
    }
  };

  // --- WEBCAM HAND TRACKING (MediaPipe Hands) ---
  let handsStarted = false;
  let camInstance = null;
  const initHandTracking = async () => {
    const btn = document.getElementById('btn-cam');
    const statusEl = document.getElementById('hand-status');
    const videoElement = document.getElementById('input-video');

    if (handsStarted) {
      try {
        if (camInstance && typeof camInstance.stop === 'function') camInstance.stop();
        if (videoElement?.srcObject) {
          videoElement.srcObject.getTracks().forEach((t) => t.stop());
          videoElement.srcObject = null;
        }
      } catch (e) { }
      handsStarted = false;
      STATE.hands.active = false;
      STATE.hands.left.target.set(-100, 0, 0);
      STATE.hands.right.target.set(100, 0, 0);
      statusEl?.classList.add('hidden');
      statusEl?.classList.remove('flex');
      btn?.classList.remove('border-emerald-500/50', 'text-emerald-400');
      return;
    }

    if (!window.Hands || !window.Camera || !videoElement) {
      alert('Hand tracking libraries are still loading. Please try again in a moment.');
      return;
    }

    btn?.classList.add('animate-pulse');
    try {
      const hands = new window.Hands({
        locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`,
      });

      hands.setOptions({
        maxNumHands: 2,
        modelComplexity: isMobile ? 0 : 1,
        minDetectionConfidence: 0.5,
        minTrackingConfidence: 0.5,
      });

      hands.onResults(onHandsResults);

      camInstance = new window.Camera(videoElement, {
        onFrame: async () => {
          if (handsStarted) await hands.send({ image: videoElement });
        },
        width: isMobile ? 320 : 640,
        height: isMobile ? 240 : 480,
      });

      handsStarted = true;
      await camInstance.start();
      btn?.classList.remove('animate-pulse');
      btn?.classList.add('border-emerald-500/50', 'text-emerald-400');
    } catch (err) {
      handsStarted = false;
      console.error('Camera Init Error:', err);
      btn?.classList.remove('animate-pulse');
      alert('Could not access camera. Please allow camera permissions.');
    }
  };

  function onHandsResults(results) {
    const statusEl = document.getElementById('hand-status');
    STATE.hands.active = false;

    if (!results.multiHandLandmarks || results.multiHandLandmarks.length === 0) {
      STATE.hands.left.target.set(-100, 0, 0);
      STATE.hands.right.target.set(100, 0, 0);
      statusEl?.classList.add('hidden');
      statusEl?.classList.remove('flex');
    } else {
      STATE.hands.active = true;
      statusEl?.classList.remove('hidden');
      statusEl?.classList.add('flex');

      for (let i = 0; i < results.multiHandLandmarks.length; i++) {
        const landmarks = results.multiHandLandmarks[i];
        const handedness = results.multiHandedness[i].label;

        const x = (0.5 - landmarks[9].x) * 50;
        const y = (0.5 - landmarks[9].y) * 35;
        const z = -landmarks[9].z * 30;

        const thumbTip = landmarks[4];
        const indexTip = landmarks[8];
        const pinchDist = Math.hypot(thumbTip.x - indexTip.x, thumbTip.y - indexTip.y);
        const state = pinchDist < 0.05 ? -1.0 : 1.0;

        if (handedness === 'Right') {
          STATE.hands.right.target.set(x, y, z);
          STATE.hands.right.state = state;
        } else {
          STATE.hands.left.target.set(x, y, z);
          STATE.hands.left.state = state;
        }
      }
    }
  }

  // --- MODE & PALETTE CONTROLS ---
  window.setHeroMode = (idx) => {
    STATE.targetMode = idx;
    document.querySelectorAll('.hero-mode-btn').forEach((btn) => {
      const modeVal = Number(btn.getAttribute('data-mode'));
      if (modeVal === idx) {
        btn.className =
          'hero-mode-btn px-2.5 py-1 rounded-full text-[10px] font-mono uppercase tracking-wider bg-white text-black transition-all';
      } else {
        btn.className =
          'hero-mode-btn px-2.5 py-1 rounded-full text-[10px] font-mono uppercase tracking-wider text-white/60 hover:text-white hover:bg-white/10 transition-all';
      }
    });
  };

  window.cycleHeroColor = (idx) => {
    STATE.colorPalette = idx;
    document.querySelectorAll('.hero-palette-btn').forEach((btn) => {
      const pVal = Number(btn.getAttribute('data-palette'));
      if (pVal === idx) {
        btn.classList.add('ring-2', 'ring-white', 'scale-110');
      } else {
        btn.classList.remove('ring-2', 'ring-white', 'scale-110');
      }
    });
  };

  document.getElementById('btn-audio')?.addEventListener('click', setupAudio);
  document.getElementById('btn-cam')?.addEventListener('click', initHandTracking);

  // --- MOUSE & TOUCH FALLBACK (Exact world-space projection at z=0) ---
  const heroHeader = container.closest('header') || window;
  const updatePointer = (clientX, clientY) => {
    if (STATE.hands.active) return;
    const rect = container.getBoundingClientRect();
    if (clientY < rect.top || clientY > rect.bottom || clientX < rect.left || clientX > rect.right) {
      STATE.hands.right.target.set(100, 0, 0);
      return;
    }
    const ndcX = ((clientX - rect.left) / rect.width) * 2 - 1;
    const ndcY = -((clientY - rect.top) / rect.height) * 2 + 1;
    const halfH = Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5)) * camera.position.z;
    const halfW = halfH * camera.aspect;
    STATE.hands.right.target.set(ndcX * halfW, ndcY * halfH, 0);
    STATE.hands.right.state = 0;
  };

  window.addEventListener('mousemove', (e) => updatePointer(e.clientX, e.clientY));
  heroHeader.addEventListener('touchmove', (e) => {
    if (e.touches[0]) updatePointer(e.touches[0].clientX, e.touches[0].clientY);
  }, { passive: true });

  document.addEventListener('mouseleave', () => {
    if (!STATE.hands.active) STATE.hands.right.target.set(100, 0, 0);
  });

  window.addEventListener('resize', () => {
    const { w, h } = getSize();
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    composer.setSize(w, h);
    CONFIG.cameraZ = window.innerWidth < 768 ? 40 : 28;
  });

  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const delta = clock.getDelta();
    STATE.time += delta;

    if (analyser && audioContext?.state === 'running') {
      analyser.getByteFrequencyData(dataArray);
      const avg = dataArray.reduce((a, b) => a + b, 0) / dataArray.length;
      STATE.audioLevel += (avg / 255 - STATE.audioLevel) * 0.1;
      material.uniforms.uAudio.value = STATE.audioLevel;
    }

    if (Math.abs(STATE.mode - STATE.targetMode) > 0.001) {
      STATE.mode += (STATE.targetMode - STATE.mode) * 0.05;
    } else {
      STATE.mode = STATE.targetMode;
    }
    material.uniforms.uMode.value = STATE.mode;

    material.uniforms.uTime.value = STATE.time;
    finalPass.uniforms.uTime.value = STATE.time;

    STATE.hands.left.pos.lerp(STATE.hands.left.target, 0.1);
    STATE.hands.right.pos.lerp(STATE.hands.right.target, 0.1);
    material.uniforms.uHandLeft.value.copy(STATE.hands.left.pos);
    material.uniforms.uHandRight.value.copy(STATE.hands.right.pos);
    material.uniforms.uHandLeftState.value = STATE.hands.left.state;
    material.uniforms.uHandRightState.value = STATE.hands.right.state;

    material.uniforms.uColor1.value.lerp(palettes[STATE.colorPalette].c1, 0.05);
    material.uniforms.uColor2.value.lerp(palettes[STATE.colorPalette].c2, 0.05);

    if (!STATE.hands.active) {
      const zTarget = CONFIG.cameraZ + Math.sin(STATE.time * 0.5) * 2;
      camera.position.z += (zTarget - camera.position.z) * 0.02;
      camera.position.x = Math.sin(STATE.time * 0.2) * 2;
      camera.position.y = Math.cos(STATE.time * 0.15) * 2;
      camera.lookAt(0, 0, 0);
    }
    material.uniforms.uCameraZ.value = camera.position.z;

    if (isMobile) {
      renderer.render(scene, camera);
    } else {
      composer.render();
    }
  }

  animate();
}
