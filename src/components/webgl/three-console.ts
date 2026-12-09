import { setConsoleFunction } from 'three';

/**
 * React Three Fiber 9.8 (última estable) crea internamente un `THREE.Clock`,
 * que three r183+ marca como obsoleto y avisa en consola en cada Canvas. No es
 * un error del sitio ni afecta al funcionamiento: se filtra SOLO ese aviso y el
 * resto de mensajes de three se mantienen. Retirar al actualizar a R3F 10.
 */
const SILENCED = 'THREE.Clock: This module has been deprecated';

setConsoleFunction((type: string, message: string, ...params: unknown[]) => {
  if (type === 'warn' && message.startsWith(SILENCED)) return;
  const fn = (console as unknown as Record<string, (...a: unknown[]) => void>)[type] ?? console.log;
  fn(message, ...params);
});
