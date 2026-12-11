/**
 * Distorsión de imagen para el "hover reveal" de servicios:
 * ondulación según la velocidad del cursor + separación RGB sutil.
 */
export const distortionVertex = /* glsl */ `
uniform vec2 uVelocity;
uniform float uTime;
varying vec2 vUv;

void main() {
  vUv = uv;
  vec3 p = position;
  float bend = sin(uv.y * 3.14159);
  p.x -= uVelocity.x * bend * 0.12;
  p.y += uVelocity.y * sin(uv.x * 3.14159) * 0.12;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}
`;

export const distortionFragment = /* glsl */ `
uniform sampler2D uTexture;
uniform vec2 uVelocity;
uniform float uProgress;
uniform float uTime;
uniform vec2 uCover; // escala para object-fit: cover
varying vec2 vUv;

void main() {
  vec2 uv = (vUv - 0.5) * uCover + 0.5;
  float wave = sin(uv.y * 14.0 + uTime * 2.0) * 0.004 * (1.0 - uProgress);
  vec2 shift = uVelocity * 0.00005;
  float r = texture2D(uTexture, uv + shift + vec2(wave, 0.0)).r;
  float g = texture2D(uTexture, uv + vec2(wave, 0.0)).g;
  float b = texture2D(uTexture, uv - shift + vec2(wave, 0.0)).b;
  // revelado desde abajo (máscara)
  float mask = step(vUv.y, uProgress);
  // Algo más oscura: el título crema se lee encima
  gl_FragColor = vec4(vec3(r, g, b) * 0.72, mask);
}
`;
