'use client';

import './three-console';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Component, type ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import {
  type Mesh,
  ShaderMaterial,
  SRGBColorSpace,
  type Texture,
  TextureLoader,
  Vector2,
} from 'three';
import { distortionFragment, distortionVertex } from '@/shaders/image-distortion';

type Props = {
  images: string[];
  active: number | null;
  /** false = render pausado (sección fuera de pantalla) */
  running?: boolean;
  /** Tamaño de la imagen en píxeles CSS */
  width?: number;
  height?: number;
};

const MAX_RETRIES = 2;

/**
 * Carga las texturas sin Suspense: cada imagen se reintenta y, si aun así
 * falla, se omite (ese servicio no muestra imagen) en lugar de lanzar un error
 * que rompería la página. El efecto es decorativo.
 */
function useTextures(urls: string[]) {
  const [textures, setTextures] = useState<(Texture | null)[]>(() => urls.map(() => null));

  useEffect(() => {
    let alive = true;
    const loader = new TextureLoader();
    const created: Texture[] = [];
    const timers: number[] = [];

    urls.forEach((url, i) => {
      const attempt = (n: number) => {
        loader.load(
          url,
          (texture) => {
            texture.colorSpace = SRGBColorSpace;
            created.push(texture);
            if (!alive) return;
            setTextures((prev) => {
              const next = [...prev];
              next[i] = texture;
              return next;
            });
          },
          undefined,
          () => {
            if (alive && n < MAX_RETRIES) {
              timers.push(window.setTimeout(() => attempt(n + 1), 800 * (n + 1)));
            }
          },
        );
      };
      attempt(0);
    });

    return () => {
      alive = false;
      timers.forEach(clearTimeout);
      created.forEach((t) => t.dispose());
    };
  }, [urls]);

  return textures;
}

function Plane({ images, active, width = 340, height = 420 }: Props) {
  const textures = useTextures(images);
  const mesh = useRef<Mesh>(null);
  const size = useThree((s) => s.size);
  const pointer = useRef(new Vector2(size.width / 2, size.height / 2));
  const pos = useRef(new Vector2(size.width / 2, size.height / 2));
  const velocity = useRef(new Vector2());
  const last = useRef<number | null>(null);

  const material = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader: distortionVertex,
        fragmentShader: distortionFragment,
        transparent: true,
        uniforms: {
          uTexture: { value: null },
          uVelocity: { value: new Vector2() },
          uProgress: { value: 0 },
          uTime: { value: 0 },
          uCover: { value: new Vector2(1, 1) },
        },
      }),
    [],
  );

  useEffect(() => () => material.dispose(), [material]);

  useEffect(() => {
    const move = (e: PointerEvent) => pointer.current.set(e.clientX, e.clientY);
    window.addEventListener('pointermove', move, { passive: true });
    return () => window.removeEventListener('pointermove', move);
  }, []);

  useFrame((_, dt) => {
    const m = mesh.current;
    if (!m) return;
    const u = material.uniforms;
    u.uTime.value += dt;

    const texture = active !== null ? textures[active] : null;
    if (active !== null && texture) {
      if (last.current !== active) {
        u.uTexture.value = texture;
        const img = texture.image as { width: number; height: number };
        const ia = img.width / img.height;
        const pa = width / height;
        u.uCover.value.set(pa < ia ? pa / ia : 1, pa < ia ? 1 : ia / pa);
        if (last.current === null) u.uProgress.value = 0;
        last.current = active;
      }
    }
    const target = texture ? 1 : 0;
    u.uProgress.value += (target - u.uProgress.value) * Math.min(1, dt * 7);
    if (!texture && u.uProgress.value < 0.01) last.current = null;

    // Seguimiento con inercia y velocidad para la distorsión
    const prevX = pos.current.x;
    const prevY = pos.current.y;
    pos.current.lerp(pointer.current, Math.min(1, dt * 8));
    velocity.current.set(pos.current.x - prevX, pos.current.y - prevY).multiplyScalar(60 * dt * 10);
    u.uVelocity.value.lerp(velocity.current, 0.2);

    m.position.set(pos.current.x - size.width / 2, -(pos.current.y - size.height / 2), 0);
    m.rotation.z = -u.uVelocity.value.x * 0.0002;
    m.visible = u.uProgress.value > 0.005;
  });

  return (
    <mesh ref={mesh} material={material}>
      <planeGeometry args={[width, height, 24, 24]} />
    </mesh>
  );
}

/**
 * Lienzo WebGL fijo (sin eventos) que muestra la imagen del servicio activo
 * siguiendo al cursor, con ondulación y separación RGB según la velocidad.
 * Va detrás del contenido de la sección (z-canvas dentro de un `isolate`):
 * el título queda siempre legible encima.
 */
/** Si WebGL falla (contexto perdido, driver…), el efecto se desactiva sin romper la página. */
class SilentBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: unknown) {
    console.warn('[HoverReveal] efecto desactivado:', error);
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export default function HoverReveal({ running = true, ...props }: Props) {
  return (
    <SilentBoundary>
      <Canvas
        frameloop={running ? 'always' : 'never'}
        orthographic
        dpr={[1, 1.5]}
        camera={{ position: [0, 0, 10], zoom: 1 }}
        gl={{ alpha: true, antialias: true }}
        className="!pointer-events-none !fixed inset-0 z-(--z-canvas)"
        aria-hidden="true"
      >
        <Plane {...props} />
      </Canvas>
    </SilentBoundary>
  );
}
