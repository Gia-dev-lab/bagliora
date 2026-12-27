/**
 * Bagliora — Hero WebGL Shader ("Nastri di capello in movimento")
 * Carica Three.js con import() dinamico solo se WebGL e motion sono attivi.
 */

import { prefersReducedMotion } from './core.js';

export async function initHeroWebGL() {
  const canvas = document.getElementById('hero-webgl');
  if (!canvas || prefersReducedMotion()) return;

  try {
    const THREE = await import(
      'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js'
    );

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 10);
    camera.position.z = 1;

    const isMobile = window.innerWidth < 768;

    const uniforms = {
      uTime: { value: 0 },
      uResolution: { value: new THREE.Vector2(canvas.clientWidth, canvas.clientHeight) },
      uPointer: { value: new THREE.Vector2(0.5, 0.5) },
      uDensity: { value: isMobile ? 16.0 : 28.0 },
    };

    const vertexShader = /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = vec4(position, 1.0);
      }
    `;

    const fragmentShader = /* glsl */ `
      precision highp float;
      varying vec2 vUv;
      uniform float uTime;
      uniform vec2 uResolution;
      uniform vec2 uPointer;
      uniform float uDensity;

      // Smooth 2D noise for organic hair ribbon flow
      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }

      void main() {
        vec2 uv = vUv;
        float aspect = uResolution.x / max(uResolution.y, 1.0);
        vec2 p = vec2((uv.x - 0.5) * aspect, uv.y - 0.5);
        vec2 ptr = vec2((uPointer.x - 0.5) * aspect, uPointer.y - 0.5);

        // Parting / opening around cursor
        vec2 diff = p - ptr;
        float dist = length(diff);
        float part = exp(-dist * 3.4) * 0.24;
        p += normalize(diff + 0.0001) * part;

        // Flowing hair waves
        float t = uTime * 0.28;
        float wave = sin(p.y * 3.2 + t + noise(p * 2.1 + t * 0.4) * 2.2) * 0.14;
        float strandCoord = (p.x + wave) * uDensity;
        float strand = abs(sin(strandCoord + noise(vec2(p.y * 4.0, t)) * 1.4));
        float fiber = pow(1.0 - strand, 2.6);

        // Specular light ray sweeping across the fibers
        float rayCenter = sin(uTime * 0.35) * 0.45 + (uPointer.x - 0.5) * 0.35;
        float ray = exp(-pow((p.x - p.y * 0.45 - rayCenter) * 3.2, 2.0));

        // Palette: Bruno Caffè -> Cioccolato -> Rame -> Riflesso Miele
        vec3 colEspresso = vec3(0.106, 0.071, 0.063); // #1B1210
        vec3 colCacao    = vec3(0.286, 0.192, 0.149); // #493126
        vec3 colRame     = vec3(0.769, 0.412, 0.227); // #C4693A
        vec3 colMiele    = vec3(0.918, 0.827, 0.675); // #EAD3AC

        vec3 color = mix(colEspresso, colCacao, fiber * 0.85);
        color = mix(color, colRame, fiber * ray * 1.25);
        color += colMiele * pow(fiber, 3.0) * pow(ray, 1.8) * 0.48;

        // Soft vignette to keep editorial legibility
        float vignette = smoothstep(1.35, 0.25, length(p));
        color *= mix(0.55, 1.0, vignette);

        gl_FragColor = vec4(color, 1.0);
      }
    `;

    const geometry = new THREE.PlaneGeometry(2, 2);
    const material = new THREE.ShaderMaterial({
      uniforms,
      vertexShader,
      fragmentShader,
      depthWrite: false,
      depthTest: false,
    });
    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);

    let targetPtrX = 0.55;
    let targetPtrY = 0.48;

    const resize = () => {
      const w = canvas.parentElement?.clientWidth || window.innerWidth;
      const h = canvas.parentElement?.clientHeight || window.innerHeight;
      renderer.setSize(w, h, false);
      uniforms.uResolution.value.set(w, h);
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });

    window.addEventListener(
      'pointermove',
      (e) => {
        targetPtrX = e.clientX / Math.max(window.innerWidth, 1);
        targetPtrY = 1.0 - e.clientY / Math.max(window.innerHeight, 1);
      },
      { passive: true }
    );

    if (window.DeviceOrientationEvent && isMobile) {
      window.addEventListener(
        'deviceorientation',
        (e) => {
          if (typeof e.gamma === 'number' && typeof e.beta === 'number') {
            targetPtrX = Math.min(1, Math.max(0, 0.5 + e.gamma / 60));
            targetPtrY = Math.min(1, Math.max(0, 0.5 - (e.beta - 45) / 60));
          }
        },
        { passive: true }
      );
    }

    let rafId = 0;
    let isVisible = true;
    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    io.observe(canvas);

    const clock = new THREE.Clock();
    const animate = () => {
      rafId = requestAnimationFrame(animate);
      if (!isVisible) return;
      uniforms.uTime.value = clock.getElapsedTime();
      uniforms.uPointer.value.x += (targetPtrX - uniforms.uPointer.value.x) * 0.06;
      uniforms.uPointer.value.y += (targetPtrY - uniforms.uPointer.value.y) * 0.06;
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      io.disconnect();
      renderer.dispose();
    };
  } catch {
    // Fallback CSS statico già presente su .hero-canvas-wrap
  }
}
