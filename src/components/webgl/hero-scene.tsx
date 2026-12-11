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
  ExtrudeGeometry,
  type Group,
  MathUtils,
  type Mesh,
  MeshPhysicalMaterial,
  ShaderMaterial,
  Vector3,
} from 'three';
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js';
import { LOGO_DOT, LOGO_SQUARE, LOGO_TWO, LOGO_ZERO } from '@/components/brand/logo-data';
import { webgl } from '@/config/motion';
import { completeTask, heroScene } from '@/lib/app-state';
import { particlesFragment, particlesVertex } from '@/shaders/particles';

const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

/** Trazos originales del logo (logo-data.ts, exportados de Figma): x 53→837, y 0→348. */
const MARK_CENTER = { x: 445, y: 174 };
const MARK_WIDTH = 784;
const GLYPHS = [
  { d: LOGO_TWO, cx: 195.5, cy: 206 },
  { d: LOGO_DOT, cx: 424, cy: 317 },
  { d: LOGO_ZERO, cx: 629.5, cy: 203.5 },
];
const SQUARE_CENTER = {
  x: LOGO_SQUARE.x + LOGO_SQUARE.width / 2 - MARK_CENTER.x,
  y: LOGO_SQUARE.y + LOGO_SQUARE.height / 2 - MARK_CENTER.y,
};
const DEPTH = 64;

/** Ola de giro: cada pieza da una vuelta completa, una tras otra, cada PERIOD s. */
const PERIOD = 6.5;
const SPIN = 1.5;
const STAGGER = 0.32;
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const spinAngle = (t: number, i: number) => {
  const local = (((t - 2.2 - i * STAGGER) % PERIOD) + PERIOD) % PERIOD;
  return local < SPIN ? easeInOut(local / SPIN) * Math.PI * 2 : 0;
};

/** Volumen de un trazo del logo, centrado en su propio eje para poder girarlo. */
function glyphGeometry(d: string, cx: number, cy: number) {
  const data = new SVGLoader().parse(
    `<svg xmlns="http://www.w3.org/2000/svg"><path d="${d}" fill-rule="evenodd"/></svg>`,
  );
  const shapes = data.paths.flatMap((path) => SVGLoader.createShapes(path));
  const g = new ExtrudeGeometry(shapes, {
    depth: DEPTH,
    bevelEnabled: true,
    bevelThickness: 7,
    bevelSize: 5,
    bevelSegments: 4,
    curveSegments: 1,
  });
  g.translate(-cx, -cy, -DEPTH / 2);
  g.computeVertexNormals();
  return g;
}

/**
 * Isotipo "2.0" en 3D: los trazos originales del logo con volumen y cromo
 * violeta. Las piezas giran en ola; el cuadro verde es el cubo (ver Rig).
 */
function LogoMark({
  reduced,
  anchor,
}: {
  reduced: boolean;
  anchor: React.RefObject<Group | null>;
}) {
  const pieces = useRef<(Mesh | null)[]>([]);
  const geometries = useMemo(() => GLYPHS.map((g) => glyphGeometry(g.d, g.cx, g.cy)), []);
  const material = useMemo(
    () =>
      new MeshPhysicalMaterial({
        color: new Color('#7c3aed'),
        metalness: 0.88,
        roughness: 0.24,
        clearcoat: 1,
        clearcoatRoughness: 0.08,
        iridescence: 0.75,
        iridescenceIOR: 1.45,
        iridescenceThicknessMinimum: 180,
        iridescenceThicknessMaximum: 620,
        envMapIntensity: 1.6,
      }),
    [],
  );

  useEffect(
    () => () => {
      geometries.forEach((g) => g.dispose());
      material.dispose();
    },
    [geometries, material],
  );

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const intro = heroScene.intro;
    pieces.current.forEach((m, i) => {
      if (!m) return;
      // Entrada escalonada: cada pieza llega girando desde atrás
      const k = easeOut(MathUtils.clamp(intro * 1.5 - i * 0.22, 0, 1));
      m.scale.setScalar(Math.max(k, 0.0001));
      m.position.z = (1 - k) * -260;
      m.rotation.y = (1 - k) * -Math.PI * 1.5 + (reduced ? 0 : spinAngle(t, i));
    });
  });

  return (
    <group scale={[1, -1, 1]}>
      {GLYPHS.map((g, i) => (
        <mesh
          key={i}
          ref={(m) => {
            pieces.current[i] = m;
          }}
          geometry={geometries[i]}
          material={material}
          position={[g.cx - MARK_CENTER.x, g.cy - MARK_CENTER.y, 0]}
        />
      ))}
      {/* Punto de anclaje del cubo: centro del cuadro verde del logo */}
      <group ref={anchor} position={[SQUARE_CENTER.x, SQUARE_CENTER.y, 0]} />
    </group>
  );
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

/** Composición: isotipo 2.0 + cubo verde, reactiva al cursor, al scroll y a la intro. */
function Rig({ reduced }: { reduced: boolean }) {
  const group = useRef<Group>(null);
  const cube = useRef<Mesh>(null);
  const anchor = useRef<Group>(null);
  const rot = useRef({ x: 0, y: 0 });
  const tmp = useMemo(() => new Vector3(), []);
  const camera = useThree((s) => s.camera);

  useFrame((state, dt) => {
    const g = group.current;
    const c = cube.current;
    const a = anchor.current;
    if (!g || !c || !a) return;
    const t = state.clock.elapsedTime;
    const p = heroScene.progress;
    const intro = easeOut(heroScene.intro);
    const k = Math.min(dt, 0.05);

    // Encaje según la pantalla: alto visible fijo (fov), ancho según proporción
    const aspect = state.size.width / Math.max(state.size.height, 1);
    const halfW = 2.75 * aspect;
    const wide = aspect >= 1.15;
    const markW = Math.min(wide ? 3.6 : 3.2, halfW * (wide ? 0.95 : 1.6));
    const unit = markW / MARK_WIDTH;
    const baseX = wide ? Math.min(halfW * 0.55, halfW - markW / 2 - 0.6) : 0;
    const baseY = wide ? 1.4 : 1.05;

    // Parallax de cursor (suavizado)
    const px = reduced ? 0 : state.pointer.x;
    const py = reduced ? 0 : state.pointer.y;
    rot.current.x = MathUtils.damp(rot.current.x, -py * 0.2, 2.5, k);
    rot.current.y = MathUtils.damp(rot.current.y, px * 0.32, 2.5, k);

    const sway = reduced ? 0 : Math.sin(t * 0.35) * 0.1;
    g.rotation.set(
      0.08 + rot.current.x + p * 0.3,
      -0.22 + rot.current.y + sway + p * 1.1,
      -0.04 + p * 0.25,
    );
    g.scale.setScalar(unit * (0.7 + 0.3 * intro) * (1 + p * 0.9));
    g.position.set(baseX, baseY + p * 0.4, 0);

    // Cubo verde: nace en el cuadro del logo y con el scroll viaja a la cámara
    g.updateMatrixWorld();
    a.getWorldPosition(tmp);
    const float = reduced ? 0 : Math.sin(t * 0.9) * 0.06;
    c.position.set(
      MathUtils.lerp(tmp.x, 0, p),
      MathUtils.lerp(tmp.y + float, 0.1, p),
      MathUtils.lerp(tmp.z + 0.1, 4.6, p * p),
    );
    const flip = reduced ? 0 : spinAngle(t, GLYPHS.length);
    c.rotation.set(
      g.rotation.x + flip * 0.5 + p * 2.4,
      g.rotation.y + flip * 0.25 + p * 1.6,
      g.rotation.z,
    );
    const side = LOGO_SQUARE.width * unit * (1 + p * 0.9);
    c.scale.setScalar(Math.max(side * intro * (1 + p * 0.4), 0.0001));

    // Zoom cinematográfico
    camera.position.z = MathUtils.lerp(9, 6.6, p);
    camera.position.y = MathUtils.lerp(0, -0.3, p);
    camera.lookAt(0, 0, 0);
  });

  return (
    <>
      <group ref={group}>
        <LogoMark reduced={reduced} anchor={anchor} />
      </group>
      <RoundedBox ref={cube} args={[1, 1, 1]} radius={0.06} smoothness={4}>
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
      <Rig reduced={reduced} />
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
        {/* Luz frontal: las caras planas del 2.0 reflejan hacia la cámara */}
        <Lightformer
          form="rect"
          intensity={2.6}
          color="#b9b0c6"
          scale={[10, 2.4, 1]}
          position={[0, 2.2, 7]}
        />
        <Lightformer
          form="rect"
          intensity={3.4}
          color="#7c3aed"
          scale={[8, 3, 1]}
          position={[-2, -2.5, 7]}
        />
      </Environment>
      <ReadySignal onReady={onReady} />
    </Canvas>
  );
}
