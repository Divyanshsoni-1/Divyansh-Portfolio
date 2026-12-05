import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import './ParticleScene.css';

const DESKTOP_PARTICLE_COUNT = 14000;
const MOBILE_PARTICLE_COUNT = 5500;
const MOBILE_BREAKPOINT = 768;
const FORMATION_DURATION = 3.0;
const LAVENDER_HEX = 0xaa88ff;

const VERTEX_SHADER = /* glsl */ `
  attribute vec3 aColor;
  attribute float aSize;
  attribute float aAlpha;

  uniform float uPixelRatio;

  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vColor = aColor;
    vAlpha = aAlpha;

    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float depth = max(-mvPosition.z, 0.5);
    gl_PointSize = aSize * uPixelRatio * (260.0 / depth);
    gl_PointSize = clamp(gl_PointSize, 1.0, 14.0);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec2 centered = gl_PointCoord - vec2(0.5);
    float dist = length(centered);

    if (dist > 0.5) {
      discard;
    }

    float falloff = smoothstep(0.5, 0.12, dist);
    gl_FragColor = vec4(vColor, vAlpha * falloff);
  }
`;

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

/**
 * Generates target coordinates, scattered start coordinates, colors, sizes,
 * and per-particle stagger delays for a hollow twisted elliptical torus.
 */
function createTwistedTorusData(count) {
  const targets = new Float32Array(count * 3);
  const starts = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const alphas = new Float32Array(count);
  const delays = new Float32Array(count);

  const majorRadius = 2.35;
  const tubeRadiusA = 0.82;
  const tubeRadiusB = 0.32;
  const twistTurns = 2.0;

  const white = new THREE.Color(0xf7f7fa);
  const softGrey = new THREE.Color(0x8e909e);
  const deepGrey = new THREE.Color(0x525461);
  const lavender = new THREE.Color(LAVENDER_HEX);
  const tempColor = new THREE.Color();

  for (let i = 0; i < count; i += 1) {
    const i3 = i * 3;
    const u = Math.random() * Math.PI * 2;
    const v = Math.random() * Math.PI * 2;

    // Slight hollow shell thickness + organic sculptural ripple
    const shellJitter = (Math.random() - 0.5) * 0.075;
    const wave = 1.0 + 0.08 * Math.cos(3 * u + 2 * v);
    const twistAngle = twistTurns * u;

    // Rotated elliptical cross-section creates a hollow twisted ribbon/torus
    const localX = (tubeRadiusA + shellJitter) * wave * Math.cos(v);
    const localY = (tubeRadiusB + shellJitter * 0.6) * wave * Math.sin(v);

    const cosTwist = Math.cos(twistAngle);
    const sinTwist = Math.sin(twistAngle);

    const radialOffset = localX * cosTwist - localY * sinTwist;
    const verticalOffset = localX * sinTwist + localY * cosTwist;

    const ringRadius = majorRadius + radialOffset;
    const tx = ringRadius * Math.cos(u);
    const ty = verticalOffset + 0.16 * Math.sin(2 * u);
    const tz = ringRadius * Math.sin(u);

    targets[i3] = tx;
    targets[i3 + 1] = ty;
    targets[i3 + 2] = tz;

    // Scattered initial positions for the ~3s formation sweep
    const spreadRadius = 3.2 + Math.random() * 4.2;
    const scatterTheta = u + (Math.random() - 0.5) * 2.4;
    const scatterPhi = (Math.random() - 0.5) * Math.PI;
    starts[i3] = tx * 0.35 + Math.cos(scatterTheta) * Math.cos(scatterPhi) * spreadRadius;
    starts[i3 + 1] = ty * 0.35 + Math.sin(scatterPhi) * spreadRadius * 0.85;
    starts[i3 + 2] = tz * 0.35 + Math.sin(scatterTheta) * Math.cos(scatterPhi) * spreadRadius;

    // Stagger based on angle around the ring so the sculpture coalesces organically
    delays[i] = (u / (Math.PI * 2)) * 0.32 + Math.random() * 0.08;

    // Palette: crisp white, soft grey depth, and subtle #AA88FF lavender highlights
    const ridgeFactor = Math.max(0, Math.cos(v * 2));
    const colorRoll = Math.random();

    if (colorRoll < 0.12 + ridgeFactor * 0.06) {
      tempColor.copy(lavender).lerp(white, Math.random() * 0.25);
      alphas[i] = 0.78 + Math.random() * 0.22;
      sizes[i] = 0.12 + Math.random() * 0.09;
    } else if (colorRoll < 0.64) {
      tempColor.copy(white).lerp(softGrey, Math.random() * 0.22);
      alphas[i] = 0.72 + Math.random() * 0.28;
      sizes[i] = 0.09 + Math.random() * 0.09;
    } else {
      tempColor.copy(softGrey).lerp(deepGrey, Math.random() * 0.6);
      alphas[i] = 0.45 + Math.random() * 0.35;
      sizes[i] = 0.075 + Math.random() * 0.07;
    }

    colors[i3] = tempColor.r;
    colors[i3 + 1] = tempColor.g;
    colors[i3 + 2] = tempColor.b;
  }

  return { targets, starts, colors, sizes, alphas, delays };
}

/**
 * Reusable Three.js WebGL particle sculpture rendering a hollow twisted torus
 * with smooth 3-second formation, subtle parallax, and cursor interaction.
 */
export default function ParticleScene({ className = '', style }) {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let prefersReducedMotion = motionQuery.matches;

    const isMobile =
      window.innerWidth < MOBILE_BREAKPOINT ||
      window.matchMedia('(pointer: coarse)').matches;
    const count = isMobile ? MOBILE_PARTICLE_COUNT : DESKTOP_PARTICLE_COUNT;

    const getSize = () => ({
      width: Math.max(container.clientWidth || window.innerWidth, 1),
      height: Math.max(container.clientHeight || window.innerHeight, 1),
    });

    const { width: initialWidth, height: initialHeight } = getSize();

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x000000);

    const camera = new THREE.PerspectiveCamera(45, initialWidth / initialHeight, 0.1, 100);
    camera.position.set(0, 0.35, 7.6);
    camera.lookAt(0, 0, 0);

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      return undefined;
    }
    const maxDpr = isMobile ? 1.5 : 2;
    const pixelRatio = Math.min(window.devicePixelRatio || 1, maxDpr);
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(initialWidth, initialHeight, false);
    renderer.setClearColor(0x000000, 1);
    renderer.domElement.className = 'particle-scene__canvas';
    renderer.domElement.setAttribute('aria-hidden', 'true');
    container.appendChild(renderer.domElement);

    const { targets, starts, colors, sizes, alphas, delays } = createTwistedTorusData(count);
    const positions = new Float32Array(count * 3);
    const velocities = new Float32Array(count * 3);
    const offsets = new Float32Array(count * 3);

    if (prefersReducedMotion) {
      positions.set(targets);
    } else {
      positions.set(starts);
    }

    const geometry = new THREE.BufferGeometry();
    const positionAttr = new THREE.BufferAttribute(positions, 3);
    positionAttr.setUsage(THREE.DynamicDrawUsage);
    geometry.setAttribute('position', positionAttr);
    geometry.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geometry.setAttribute('aAlpha', new THREE.BufferAttribute(alphas, 1));

    const material = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      uniforms: {
        uPixelRatio: { value: pixelRatio },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const sculpture = new THREE.Points(geometry, material);
    sculpture.rotation.x = 0.42;
    sculpture.rotation.z = -0.18;
    scene.add(sculpture);

    // Interaction & parallax state
    const pointerNdc = new THREE.Vector2(0, 0);
    const smoothPointer = new THREE.Vector2(0, 0);
    const raycaster = new THREE.Raycaster();
    const interactionPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    const worldHit = new THREE.Vector3();
    const localHit = new THREE.Vector3();
    const inverseMatrix = new THREE.Matrix4();
    let pointerActive = false;

    const handlePointerMove = (event) => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -(((event.clientY - rect.top) / rect.height) * 2 - 1);
      const isInside = nx >= -1 && nx <= 1 && ny >= -1 && ny <= 1;
      pointerNdc.set(THREE.MathUtils.clamp(nx, -1, 1), THREE.MathUtils.clamp(ny, -1, 1));
      pointerActive = isInside;
    };

    const handlePointerLeave = () => {
      pointerActive = false;
    };

    const updateRendererSize = () => {
      const { width, height } = getSize();
      const nextPixelRatio = Math.min(window.devicePixelRatio || 1, maxDpr);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(nextPixelRatio);
      renderer.setSize(width, height, false);
      material.uniforms.uPixelRatio.value = nextPixelRatio;

      if (prefersReducedMotion) {
        renderer.render(scene, camera);
      }
    };

    let resizeObserver = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(updateRendererSize);
      resizeObserver.observe(container);
    }

    window.addEventListener('resize', updateRendererSize);
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('pointerleave', handlePointerLeave);

    let rafId = null;
    let startTime = performance.now();
    let lastTime = startTime;

    const renderStatic = () => {
      positions.set(targets);
      velocities.fill(0);
      offsets.fill(0);
      positionAttr.needsUpdate = true;
      camera.position.set(0, 0.35, 7.6);
      camera.lookAt(0, 0, 0);
      sculpture.rotation.set(0.42, 0.25, -0.18);
      renderer.render(scene, camera);
    };

    const animate = (now) => {
      rafId = window.requestAnimationFrame(animate);

      const rawDt = (now - lastTime) * 0.001;
      lastTime = now;
      const dt = Math.min(Math.max(rawDt, 0.001), 0.05);
      const elapsed = (now - startTime) * 0.001;

      // Subtle camera parallax
      const targetParallaxX = pointerActive ? pointerNdc.x * 0.48 : 0;
      const targetParallaxY = pointerActive ? pointerNdc.y * 0.34 : 0;
      smoothPointer.x += (targetParallaxX - smoothPointer.x) * Math.min(1, dt * 4.5);
      smoothPointer.y += (targetParallaxY - smoothPointer.y) * Math.min(1, dt * 4.5);

      camera.position.x = smoothPointer.x;
      camera.position.y = 0.35 + smoothPointer.y;
      camera.lookAt(0, 0, 0);

      // Slow sculptural rotation
      sculpture.rotation.y = elapsed * 0.14;
      sculpture.rotation.x = 0.42 + Math.sin(elapsed * 0.22) * 0.06;
      sculpture.updateMatrixWorld();

      // Project cursor onto view-facing plane through origin in sculpture's local space
      let hasLocalHit = false;
      if (pointerActive) {
        interactionPlane.normal.copy(camera.position).normalize();
        raycaster.setFromCamera(pointerNdc, camera);
        if (raycaster.ray.intersectPlane(interactionPlane, worldHit)) {
          inverseMatrix.copy(sculpture.matrixWorld).invert();
          localHit.copy(worldHit).applyMatrix4(inverseMatrix);
          hasLocalHit = true;
        }
      }

      const interactionRadius = 1.25;
      const interactionRadiusSq = interactionRadius * interactionRadius;
      const springStiffness = 22.0;
      const damping = Math.exp(-6.5 * dt);
      const pushStrength = 1.35;

      for (let i = 0; i < count; i += 1) {
        const i3 = i * 3;
        const delay = delays[i];
        const rawProgress = (elapsed - delay) / (FORMATION_DURATION - 0.4);
        const clamped = rawProgress <= 0 ? 0 : rawProgress >= 1 ? 1 : rawProgress;
        const eased = clamped === 1 ? 1 : easeOutCubic(clamped);

        const baseX = starts[i3] + (targets[i3] - starts[i3]) * eased;
        const baseY = starts[i3 + 1] + (targets[i3 + 1] - starts[i3 + 1]) * eased;
        const baseZ = starts[i3 + 2] + (targets[i3 + 2] - starts[i3 + 2]) * eased;

        let ox = offsets[i3];
        let oy = offsets[i3 + 1];
        let oz = offsets[i3 + 2];

        let vx = velocities[i3];
        let vy = velocities[i3 + 1];
        let vz = velocities[i3 + 2];

        if (hasLocalHit && eased > 0.35) {
          const px = baseX + ox;
          const py = baseY + oy;
          const pz = baseZ + oz;

          const dx = px - localHit.x;
          const dy = py - localHit.y;
          const dz = pz - localHit.z;
          const distSq = dx * dx + dy * dy + dz * dz;

          if (distSq < interactionRadiusSq && distSq > 0.00001) {
            const dist = Math.sqrt(distSq);
            const falloff = 1.0 - dist / interactionRadius;
            const impulse = falloff * falloff * pushStrength * dt * 18.0;
            const invDist = 1.0 / dist;

            vx += dx * invDist * impulse;
            vy += dy * invDist * impulse;
            vz += dz * invDist * impulse;
          }
        }

        // Spring return force toward target position
        vx += -ox * springStiffness * dt;
        vy += -oy * springStiffness * dt;
        vz += -oz * springStiffness * dt;

        vx *= damping;
        vy *= damping;
        vz *= damping;

        ox += vx * dt;
        oy += vy * dt;
        oz += vz * dt;

        offsets[i3] = ox;
        offsets[i3 + 1] = oy;
        offsets[i3 + 2] = oz;

        velocities[i3] = vx;
        velocities[i3 + 1] = vy;
        velocities[i3 + 2] = vz;

        positions[i3] = baseX + ox;
        positions[i3 + 1] = baseY + oy;
        positions[i3 + 2] = baseZ + oz;
      }

      positionAttr.needsUpdate = true;
      renderer.render(scene, camera);
    };

    const handleMotionChange = (event) => {
      prefersReducedMotion = event.matches;
      if (prefersReducedMotion) {
        if (rafId !== null) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        }
        renderStatic();
      } else {
        startTime = performance.now() - FORMATION_DURATION * 1000;
        lastTime = performance.now();
        if (rafId === null) {
          rafId = window.requestAnimationFrame(animate);
        }
      }
    };

    motionQuery.addEventListener('change', handleMotionChange);

    if (prefersReducedMotion) {
      renderStatic();
    } else {
      rafId = window.requestAnimationFrame(animate);
    }

    return () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      motionQuery.removeEventListener('change', handleMotionChange);
      window.removeEventListener('resize', updateRendererSize);
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('pointerleave', handlePointerLeave);
      if (resizeObserver) {
        resizeObserver.disconnect();
      }
      scene.remove(sculpture);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const combinedClassName = className ? `particle-scene ${className}` : 'particle-scene';

  return <div ref={containerRef} className={combinedClassName} style={style} />;
}
