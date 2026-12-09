/** Partículas cuadradas (eco del cuadro de marca) con parpadeo y deriva. */
export const particlesVertex = /* glsl */ `
uniform float uTime;
uniform float uPixelRatio;
uniform float uSize;
uniform float uScroll;
attribute float aScale;
attribute float aSeed;
varying float vAlpha;
varying float vSeed;

void main() {
  vec3 p = position;
  p.y += sin(uTime * 0.25 + aSeed * 6.2831) * 0.25 + uScroll * (1.0 + aSeed) * 2.0;
  p.x += cos(uTime * 0.18 + aSeed * 12.0) * 0.15;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = uSize * aScale * uPixelRatio * (1.0 / -mv.z);
  vAlpha = 0.35 + 0.65 * (0.5 + 0.5 * sin(uTime * (0.8 + aSeed) + aSeed * 40.0));
  vSeed = aSeed;
}
`;

export const particlesFragment = /* glsl */ `
uniform vec3 uColorA;
uniform vec3 uColorB;
uniform float uOpacity;
varying float vAlpha;
varying float vSeed;

void main() {
  // gl_PointCoord sin descarte = cuadrado perfecto
  vec3 color = mix(uColorA, uColorB, step(0.82, vSeed));
  gl_FragColor = vec4(color, vAlpha * uOpacity);
}
`;
