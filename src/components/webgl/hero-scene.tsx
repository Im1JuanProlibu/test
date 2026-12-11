'use client';

import './three-console';
import { Environment, Lightformer, PerformanceMonitor, RoundedBox } from '@react-three/drei';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  type Group,
  MathUtils,
  type Mesh,
  MeshPhysicalMaterial,
  ShaderMaterial,
} from 'three';
import { webgl } from '@/config/motion';
import { completeTask, heroScene } from '@/lib/app-state';
import { simplexNoise3D } from '@/shaders/noise';
import { particlesFragment, particlesVertex } from '@/shaders/particles';
import { createRibbonGeometry, sculpturePath } from './ribbon-geometry';

type Quality = 'high' | 'low';

const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

/** Escultura cromada violeta con deformación "respirante" por shader. */
function Sculpture({ quality, reduced }: { quality: Quality; reduced: boolean }) {
  const geometry = useMemo(
    () =>
      createRibbonGeometry({
        points: sculpturePath,
        steps: quality === 'high' ? 420 : 220,
        radial: quality === 'high' ? 36 : 20,
      }),
    [quality],
  );

  const uniforms = useMemo(() => ({ uTime: { value: 0 }, uAmp: { value: 0.085 } }), []);

  const material = useMemo(() => {
    const m = new MeshPhysicalMaterial({
      color: new Color('#6a2be0'),
      metalness: 1,
      roughness: 0.14,
      clearcoat: 1,
      clearcoatRoughness: 0.06,
      iridescence: 0.9,
      iridescenceIOR: 1.45,
      iridescenceThicknessMinimum: 180,
      iridescenceThicknessMaximum: 620,
      envMapIntensity: 1.55,
    });
    m.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = uniforms.uTime;
      shader.uniforms.uAmp = uniforms.uAmp;
      shader.vertexShader = shader.vertexShader
        .replace(
          '#include <common>',
          `#include <common>\nuniform float uTime;\nuniform float uAmp;\n${simplexNoise3D}`,
        )
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
          float nz = snoise(position * 0.5 + vec3(uTime * 0.2, uTime * 0.12, 0.0));
          transformed += normal * nz * uAmp;`,
        );
    };
    return m;
  }, [uniforms]);

  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material],
  );

  useFrame((_, dt) => {
    if (!reduced) uniforms.uTime.value += dt;
  });

  return <mesh geometry={geometry} material={material} />;
}

/** Partículas cuadradas sutiles (lavanda + algunas verdes). */
function Particles({ count }: { count: number }) {
  const gl = useThree((s) => s.gl);
  const { geometry, material } = useMemo(() => {
    const g = new BufferGeometry();
    const pos = new Float32Array(count * 3);
    const scale = new Float32Array(count);
    const seed = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = MathUtils.randFloatSpread(16);
      pos[i * 3 + 1] = MathUtils.randFloatSpread(9);
      pos[i * 3 + 2] = MathUtils.randFloat(-5, 2.5);
      scale[i] = MathUtils.randFloat(0.4, 1.4);
      seed[i] = Math.random();
    }
    g.setAttribute('position', new BufferAttribute(pos, 3));
    g.setAttribute('aScale', new BufferAttribute(scale, 1));
    g.setAttribute('aSeed', new BufferAttribute(seed, 1));
    const m = new ShaderMaterial({
      vertexShader: particlesVertex,
      fragmentShader: particlesFragment,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: Math.min(gl.getPixelRatio(), 2) },
        uSize: { value: 26 },
        uScroll: { value: 0 },
        uOpacity: { value: 0 },
        uColorA: { value: new Color('#b9b0c6') },
        uColorB: { value: new Color('#c8ff00') },
      },
    });
    return { geometry: g, material: m };
  }, [count, gl]);

  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material],
  );

  useFrame((_, dt) => {
    material.uniforms.uTime.value += dt;
    material.uniforms.uScroll.value = heroScene.progress;
    material.uniforms.uOpacity.value = easeOut(heroScene.intro) * 0.8;
  });

  return <points geometry={geometry} material={material} />;
}

/** Composición: escultura + cubo verde, reactiva al cursor, al scroll y a la intro. */
function Rig({
  quality,
  reduced,
  compact,
}: {
  quality: Quality;
  reduced: boolean;
  compact: boolean;
}) {
  const group = useRef<Group>(null);
  const cube = useRef<Mesh>(null);
  const rot = useRef({ x: 0, y: 0 });
  const camera = useThree((s) => s.camera);

  useFrame((state, dt) => {
    const g = group.current;
    const c = cube.current;
    if (!g || !c) return;
    const t = state.clock.elapsedTime;
    const p = heroScene.progress;
    const intro = easeOut(heroScene.intro);
    const k = Math.min(dt, 0.05);

    // Parallax de cursor (suavizado)
    const px = reduced ? 0 : state.pointer.x;
    const py = reduced ? 0 : state.pointer.y;
    rot.current.x = MathUtils.damp(rot.current.x, -py * 0.22, 2.5, k);
    rot.current.y = MathUtils.damp(rot.current.y, px * 0.35, 2.5, k);

    const idle = reduced ? 0 : t * 0.05;
    g.rotation.set(
      0.18 + rot.current.x + p * 0.35,
      -0.35 + rot.current.y + idle + p * 1.25 + (1 - intro) * -1.4,
      -0.08 + p * 0.3,
    );
    const base = compact ? 0.58 : 1;
    g.scale.setScalar(base * (0.55 + 0.45 * intro) * (1 + p * 0.9));
    g.position.set(compact ? 0 : 0.6, (compact ? 0.55 : 0) + p * 0.4, 0);

    // Cubo verde flotante: en el scroll viaja hacia la cámara (enlaza con la máscara)
    const float = reduced ? 0 : Math.sin(t * 0.9) * 0.14;
    // En celular el ancho visible es ~±1.15: el cubo va adentro y bajo el header
    const bx = compact ? 0.55 : 2.55;
    const by = compact ? 1.2 : 1.05;
    c.position.set(
      MathUtils.lerp(bx + px * 0.25, 0, p),
      MathUtils.lerp(by + float + py * 0.2, 0.1, p),
      MathUtils.lerp(0.9, 4.6, p * p),
    );
    c.rotation.set((reduced ? 0.5 : t * 0.35) + p * 2.4, (reduced ? 0.7 : t * 0.5) + p * 1.6, 0.2);
    const cs = (compact ? 0.75 : 1) * intro * (1 + p * 0.4);
    c.scale.setScalar(Math.max(cs, 0.0001));

    // Zoom cinematográfico
    camera.position.z = MathUtils.lerp(9, 6.6, p);
    camera.position.y = MathUtils.lerp(0, -0.3, p);
    camera.lookAt(0, 0, 0);
  });

  return (
    <>
      <group ref={group}>
        <Sculpture quality={quality} reduced={reduced} />
      </group>
      <RoundedBox ref={cube} args={[0.92, 0.92, 0.92]} radius={0.05} smoothness={4}>
        <meshStandardMaterial
          color="#c8ff00"
          emissive="#9fd100"
          emissiveIntensity={0.45}
          roughness={0.32}
          metalness={0.05}
        />
      </RoundedBox>
    </>
  );
}

/** Señala al preloader que la escena ya pintó sus primeros frames. */
function ReadySignal({ onReady }: { onReady?: () => void }) {
  const frames = useRef(0);
  const done = useRef(false);
  useFrame(() => {
    if (done.current) return;
    frames.current += 1;
    if (frames.current > 3) {
      done.current = true;
      completeTask('webgl');
      onReady?.();
    }
  });
  return null;
}

type HeroSceneProps = {
  active: boolean;
  compact: boolean;
  reduced: boolean;
  onReady?: () => void;
};

export default function HeroScene({ active, compact, reduced, onReady }: HeroSceneProps) {
  const quality: Quality = compact ? 'low' : 'high';
  const [dpr, setDpr] = useState<[number, number]>(compact ? webgl.dprMobile : webgl.dprDesktop);

  return (
    <Canvas
      dpr={dpr}
      frameloop={active ? 'always' : 'never'}
      camera={{ position: [0, 0, 9], fov: 34, near: 0.1, far: 60 }}
      gl={{ antialias: !compact, alpha: true, powerPreference: 'high-performance' }}
      aria-hidden="true"
      className="!absolute inset-0"
    >
      <PerformanceMonitor onDecline={() => setDpr([1, 1])} />
      <ambientLight intensity={0.25} />
      <directionalLight position={[4, 6, 5]} intensity={1.6} color="#f5efe6" />
      <directionalLight position={[-5, -2, 3]} intensity={0.8} color="#7c3aed" />
      <Rig quality={quality} reduced={reduced} compact={compact} />
      <Particles count={compact ? 90 : 260} />
      <Environment resolution={compact ? 128 : 256} frames={1}>
        <color attach="background" args={['#12051f']} />
        <Lightformer
          form="rect"
          intensity={5}
          color="#ffffff"
          scale={[12, 1.4, 1]}
          position={[0, 4.5, -2]}
          rotation-x={Math.PI / 2}
        />
        <Lightformer
          form="rect"
          intensity={2.4}
          color="#b9b0c6"
          scale={[2.5, 9, 1]}
          position={[-6, 0.5, 0]}
          rotation-y={Math.PI / 2}
        />
        <Lightformer
          form="rect"
          intensity={7}
          color="#7c3aed"
          scale={[4, 9, 1]}
          position={[6, 0, -1]}
          rotation-y={-Math.PI / 2}
        />
        <Lightformer
          form="ring"
          intensity={4}
          color="#c8ff00"
          scale={2.2}
          position={[2.5, -3, 4]}
        />
        <Lightformer
          form="rect"
          intensity={1.6}
          color="#f5efe6"
          scale={[9, 3, 1]}
          position={[0, -4.5, 5]}
          rotation-x={-Math.PI / 2}
        />
        <Lightformer form="circle" intensity={3} color="#2d0a5c" scale={6} position={[0, 0, -8]} />
      </Environment>
      <ReadySignal onReady={onReady} />
    </Canvas>
  );
}
