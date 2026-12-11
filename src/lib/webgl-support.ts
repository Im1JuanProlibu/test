/**
 * Detección de capacidades WebGL (sin importar three: no engorda el bundle
 * principal). El resultado se cachea para no crear un contexto WebGL de
 * prueba en cada visita al home.
 */

let cached: boolean | null = null;

/**
 * WebGL disponible y acelerado por GPU. Los renderizadores por software
 * (SwiftShader, llvmpipe…) mueven las escenas a 2–5 fps y bloquean el hilo
 * principal: en ese caso se usan alternativas estáticas.
 */
function detectGpuWebGL() {
  try {
    const canvas = document.createElement('canvas');
    const gl = (canvas.getContext('webgl2') ||
      canvas.getContext('webgl')) as WebGLRenderingContext | null;
    if (!gl) return false;
    const info = gl.getExtension('WEBGL_debug_renderer_info');
    const renderer = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : '';
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return !/swiftshader|llvmpipe|softpipe|software|basic render/i.test(renderer);
  } catch {
    return false;
  }
}

/**
 * iPhone/iPad (también iPadOS, que se anuncia como Mac con pantalla táctil).
 * Safari en iOS reporta siempre `hardwareConcurrency = 2` para evitar el
 * fingerprinting, sin importar los núcleos reales, así que ese dato no sirve
 * para decidir en Apple.
 */
function isAppleTouch() {
  const ua = navigator.userAgent;
  return /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
}

/** Dispositivos con ahorro de datos o muy poca memoria/CPU. */
function isLowPower() {
  const nav = navigator as Navigator & {
    connection?: { saveData?: boolean };
    deviceMemory?: number;
  };
  if (nav.connection?.saveData) return true;
  if (typeof nav.deviceMemory === 'number' && nav.deviceMemory <= 2) return true;
  if (
    !isAppleTouch() &&
    typeof nav.hardwareConcurrency === 'number' &&
    nav.hardwareConcurrency <= 2
  ) {
    return true;
  }
  return false;
}

/** true si conviene ejecutar escenas WebGL en este dispositivo. */
export function canUseWebGL() {
  if (typeof window === 'undefined') return false;
  if (cached === null) cached = !isLowPower() && detectGpuWebGL();
  return cached;
}
