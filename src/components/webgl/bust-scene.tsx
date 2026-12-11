'use client';

import './three-console';
import { Environment, Lightformer, PerformanceMonitor, useGLTF } from '@react-three/drei';
import { Canvas, useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CanvasTexture,
  Color,
  ExtrudeGeometry,
  type Group,
  MathUtils,
  type Mesh,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  Shape,
  SRGBColorSpace,
} from 'three';
import { webgl } from '@/config/motion';
import { bustScene } from '@/lib/app-state';
import { withBase } from '@/lib/base-path';

export const BUST_URL = withBase('/models/marble-bust/marble_bust_01_1k.gltf');

/**
 * Medidas del modelo (metros del glTF): base en y=0, coronilla en y≈0.515.
 * La cabeza mira ~14° a un lado respecto del pecho: FRONT_YAW la pone de frente
 * y los lentes se orientan con la cara (GLASSES_*), calibrados a ojo.
 */
const FRONT_YAW = 0.25;
const GLASSES_POS: [number, number, number] = [-0.031, 0.38, 0.132];
const GLASSES_YAW = -0.25;
const GLASSES_SCALE = 1.2;
/** Curvatura de los lentes: cuánto gira cada cristal hacia afuera */
const WRAP = 0.42;
/** Giro inicial: de medio lado (~55°) */
const SIDE_YAW = 0.95;

const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

/** Degradado del cristal: violeta arriba → verde neón abajo, como la marca. */
function lensTexture() {
  const c = document.createElement('canvas');
  c.width = 4;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  const g = ctx.createLinearGradient(0, 0, 0, 128);
  g.addColorStop(0, '#2a0a5e');
  g.addColorStop(0.35, '#7c3aed');
  g.addColorStop(0.7, '#a35cff');
  g.addColorStop(1, '#c8ff00');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 4, 128);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}

/** Contorno de un cristal (estilo deportivo, más ancho afuera). Unidades: metros. */
function lensShape(mirror: boolean) {
  const s = mirror ? -1 : 1;
  const w = 0.05;
  const h = 0.034;
  const shape = new Shape();
  shape.moveTo(s * 0.004, h * 0.5);
  shape.bezierCurveTo(s * w * 0.4, h * 0.62, s * w * 0.9, h * 0.6, s * w, h * 0.38);
  shape.bezierCurveTo(s * w * 1.06, h * 0.05, s * w * 0.95, -h * 0.5, s * w * 0.6, -h * 0.5);
  shape.bezierCurveTo(s * w * 0.3, -h * 0.5, s * 0.01, -h * 0.3, s * 0.002, h * 0.05);
  shape.closePath();
  return shape;
}

/** Lentes con cristal degradado y montura negra, ajustados a la cara del busto. */
function Sunglasses() {
  const { lens, lensMat, frameMat } = useMemo(() => {
    const opts = {
      depth: 0.003,
      bevelEnabled: true,
      bevelThickness: 0.0015,
      bevelSize: 0.0015,
      bevelSegments: 2,
      curveSegments: 16,
    };
    const lensMat = new MeshPhysicalMaterial({
      map: lensTexture(),
      metalness: 0.15,
      roughness: 0.06,
      clearcoat: 1,
      clearcoatRoughness: 0.04,
      iridescence: 0.6,
      iridescenceIOR: 1.6,
      envMapIntensity: 1.2,
    });
    // El degradado brilla un poco por sí mismo para que se lea violeta → neón
    lensMat.emissiveMap = lensMat.map;
    lensMat.emissive = new Color('#ffffff');
    lensMat.emissiveIntensity = 0.45;
    const frameMat = new MeshStandardMaterial({
      color: new Color('#0d0b12'),
      metalness: 0.4,
      roughness: 0.35,
    });
    return {
      lens: [
        new ExtrudeGeometry(lensShape(false), opts),
        new ExtrudeGeometry(lensShape(true), opts),
      ],
      lensMat,
      frameMat,
    };
  }, []);

  useEffect(
    () => () => {
      lens.forEach((g) => g.dispose());
      lensMat.map?.dispose();
      lensMat.dispose();
      frameMat.dispose();
    },
    [lens, lensMat, frameMat],
  );

  // UV del degradado: de arriba (y=+h/2) a abajo (y=-h/2)
  useMemo(() => {
    lens.forEach((g) => {
      const pos = g.attributes.position;
      const uv = g.attributes.uv;
      for (let i = 0; i < pos.count; i++)
        uv.setXY(i, 0.5, MathUtils.clamp(0.5 + pos.getY(i) / 0.034, 0, 1));
      uv.needsUpdate = true;
    });
  }, [lens]);

  return (
    <group position={GLASSES_POS} rotation={[0, GLASSES_YAW, 0]} scale={GLASSES_SCALE}>
      {/* Cada lado: cristal girado hacia afuera (envuelve la cara), barra
          superior sobre el cristal y patilla que vuelve recta hacia la oreja */}
      {([1, -1] as const).map((side, i) => (
        <group key={side} position={[side * 0.006, 0, 0]} rotation={[0, side * WRAP, 0]}>
          <mesh geometry={lens[i]} material={lensMat} />
          <mesh material={frameMat} position={[side * 0.027, 0.0195, 0.003]}>
            <boxGeometry args={[0.054, 0.0035, 0.0045]} />
          </mesh>
          <group position={[side * 0.051, 0.016, 0.002]} rotation={[0, -side * (WRAP + 0.2), 0]}>
            <mesh material={frameMat} position={[0, 0, -0.065]}>
              <boxGeometry args={[0.0035, 0.0045, 0.13]} />
            </mesh>
          </group>
        </group>
      ))}
      {/* Puente sobre la nariz */}
      <mesh material={frameMat} position={[0, 0.016, 0.004]}>
        <boxGeometry args={[0.016, 0.003, 0.003]} />
      </mesh>
    </group>
  );
}

function Bust({ reduced }: { reduced: boolean }) {
  const { scene } = useGLTF(BUST_URL);
  const group = useRef<Group>(null);
  const turn = useRef(0);
  const look = useRef({ x: 0, y: 0 });

  useMemo(() => {
    scene.traverse((o) => {
      const m = o as Mesh;
      if (m.isMesh) {
        const mat = m.material as MeshStandardMaterial;
        mat.envMapIntensity = 0.9;
        mat.color = new Color('#e9e4ee');
      }
    });
  }, [scene]);

  useFrame((state, dt) => {
    const g = group.current;
    if (!g) return;
    const k = Math.min(dt, 0.05);
    turn.current = MathUtils.damp(turn.current, reduced ? 1 : bustScene.turn, 6, k);
    look.current.x = MathUtils.damp(look.current.x, reduced ? 0 : state.pointer.x * 0.18, 3, k);
    look.current.y = MathUtils.damp(look.current.y, reduced ? 0 : -state.pointer.y * 0.08, 3, k);
    const t = state.clock.elapsedTime;
    const idle = reduced ? 0 : Math.sin(t * 0.6) * 0.025;
    g.rotation.set(
      look.current.y,
      FRONT_YAW + SIDE_YAW * (1 - easeInOut(turn.current)) + look.current.x + idle,
      0,
    );
    g.position.y = -0.3 + (reduced ? 0 : Math.sin(t * 0.8) * 0.004);
  });

  return (
    <group ref={group} position={[0, -0.3, 0]}>
      <primitive object={scene} />
      <Sunglasses />
    </group>
  );
}

function Ready({ onReady }: { onReady?: () => void }) {
  const frames = useRef(0);
  useFrame(() => {
    frames.current += 1;
    if (frames.current === 4) onReady?.();
  });
  return null;
}

type BustSceneProps = {
  active: boolean;
  compact: boolean;
  reduced: boolean;
  onReady?: () => void;
};

/** Busto de mármol con lentes: de medio lado a de frente con el scroll. */
export default function BustScene({ active, compact, reduced, onReady }: BustSceneProps) {
  const [dpr, setDpr] = useState<[number, number]>(compact ? webgl.dprMobile : webgl.dprDesktop);
  return (
    <Canvas
      dpr={dpr}
      frameloop={active ? 'always' : 'never'}
      camera={{ position: [0, 0.06, 0.95], fov: 30, near: 0.05, far: 10 }}
      gl={{ antialias: true, alpha: true }}
      aria-hidden="true"
      className="!absolute inset-0"
    >
      <PerformanceMonitor onDecline={() => setDpr([1, 1])} />
      <ambientLight intensity={0.35} />
      <directionalLight position={[1.2, 1.6, 1.4]} intensity={2.2} color="#fff6ec" />
      <directionalLight position={[-1.6, 0.4, -0.6]} intensity={3.2} color="#8a3afc" />
      <directionalLight position={[1.4, -0.4, -0.8]} intensity={0.8} color="#c8ff00" />
      <Bust reduced={reduced} />
      <Environment resolution={128} frames={1}>
        <Lightformer
          form="rect"
          intensity={3}
          color="#ffffff"
          scale={[4, 1, 1]}
          position={[0, 3, 1]}
          rotation-x={Math.PI / 2}
        />
        <Lightformer
          form="rect"
          intensity={5}
          color="#7c3aed"
          scale={[2, 5, 1]}
          position={[-3, 0, 0]}
          rotation-y={Math.PI / 2}
        />
        <Lightformer
          form="rect"
          intensity={2}
          color="#c8ff00"
          scale={[2, 4, 1]}
          position={[3, -0.5, 0]}
          rotation-y={-Math.PI / 2}
        />
        <Lightformer
          form="rect"
          intensity={1.5}
          color="#f5efe6"
          scale={[5, 2, 1]}
          position={[0, 0.5, 3]}
        />
      </Environment>
      <Ready onReady={onReady} />
    </Canvas>
  );
}
