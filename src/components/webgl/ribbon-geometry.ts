import { BufferAttribute, BufferGeometry, CatmullRomCurve3, Vector3 } from 'three';

type RibbonOptions = {
  /** Puntos de control de la trayectoria */
  points: Vector3[];
  /** Segmentos a lo largo de la curva */
  steps?: number;
  /** Segmentos de la sección transversal */
  radial?: number;
  width?: number;
  thickness?: number;
  /** Vueltas de torsión a lo largo de la cinta */
  twist?: number;
  /** Exponente de la superelipse (2 = elipse, >2 = rectángulo redondeado) */
  squareness?: number;
};

/**
 * Escultura procedural: una cinta gruesa con sección de rectángulo
 * redondeado (superelipse), torsionada a lo largo de una curva suave y
 * afinada en los extremos (sin tapas visibles). Geometría propia, sin
 * modelos externos.
 */
export function createRibbonGeometry({
  points,
  steps = 360,
  radial = 28,
  width = 1.15,
  thickness = 0.42,
  twist = 1.25,
  squareness = 3.2,
}: RibbonOptions) {
  const curve = new CatmullRomCurve3(points, false, 'centripetal', 0.5);
  const frames = curve.computeFrenetFrames(steps, false);
  const ringSize = radial + 1;
  const positions = new Float32Array((steps + 1) * ringSize * 3);
  const uvs = new Float32Array((steps + 1) * ringSize * 2);
  const indices: number[] = [];

  const p = new Vector3();
  const n = new Vector3();
  const b = new Vector3();
  const v = new Vector3();

  const smooth = (e0: number, e1: number, x: number) => {
    const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)));
    return t * t * (3 - 2 * t);
  };

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    curve.getPointAt(t, p);
    const N = frames.normals[i];
    const B = frames.binormals[i];
    const angle = t * Math.PI * 2 * twist;
    const ca = Math.cos(angle);
    const sa = Math.sin(angle);
    // Ejes de la sección rotados por la torsión
    n.copy(N).multiplyScalar(ca).addScaledVector(B, sa);
    b.copy(B).multiplyScalar(ca).addScaledVector(N, -sa);
    // Afinado de extremos + leve variación de grosor
    const taper = smooth(0, 0.09, t) * smooth(1, 0.91, t);
    const w = width * (0.82 + 0.18 * Math.sin(t * Math.PI)) * taper;
    const h = thickness * (0.9 + 0.1 * Math.cos(t * Math.PI * 3)) * Math.max(taper, 0.0001);

    for (let j = 0; j <= radial; j++) {
      const a = (j / radial) * Math.PI * 2;
      const c = Math.cos(a);
      const s = Math.sin(a);
      // Superelipse: |x|^k + |y|^k = 1
      const sx = Math.sign(c) * Math.pow(Math.abs(c), 2 / squareness);
      const sy = Math.sign(s) * Math.pow(Math.abs(s), 2 / squareness);
      v.copy(p)
        .addScaledVector(n, sx * w * 0.5)
        .addScaledVector(b, sy * h * 0.5);
      const k = (i * ringSize + j) * 3;
      positions[k] = v.x;
      positions[k + 1] = v.y;
      positions[k + 2] = v.z;
      const u = (i * ringSize + j) * 2;
      uvs[u] = t;
      uvs[u + 1] = j / radial;
    }
  }

  for (let i = 0; i < steps; i++) {
    for (let j = 0; j < radial; j++) {
      const a = i * ringSize + j;
      const b2 = (i + 1) * ringSize + j;
      const c = (i + 1) * ringSize + j + 1;
      const d = i * ringSize + j + 1;
      indices.push(a, b2, d, b2, c, d);
    }
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  // Soldar normales en la costura de la sección (j = 0 ↔ j = radial)
  const normals = geometry.getAttribute('normal') as BufferAttribute;
  for (let i = 0; i <= steps; i++) {
    const a = i * ringSize;
    const z = i * ringSize + radial;
    v.set(
      normals.getX(a) + normals.getX(z),
      normals.getY(a) + normals.getY(z),
      normals.getZ(a) + normals.getZ(z),
    ).normalize();
    normals.setXYZ(a, v.x, v.y, v.z);
    normals.setXYZ(z, v.x, v.y, v.z);
  }
  normals.needsUpdate = true;
  geometry.computeBoundingSphere();
  return geometry;
}

/** Trayectoria en "S" amplia, inspirada en la escultura de los bocetos de Figma. */
export const sculpturePath = [
  new Vector3(-3.6, -1.5, -0.6),
  new Vector3(-2.4, 0.4, 0.5),
  new Vector3(-0.9, 1.2, -0.2),
  new Vector3(0.2, 0.1, 0.8),
  new Vector3(0.9, -1.1, 0.1),
  new Vector3(2.2, -0.9, -0.7),
  new Vector3(3.1, 0.5, 0.2),
  new Vector3(3.5, 1.7, -0.4),
];
