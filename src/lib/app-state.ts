'use client';

/**
 * Estado global mínimo de la experiencia (sin librerías extra).
 * - `ready`: el preloader terminó (o se omitió) y el Hero puede revelarse.
 * - Tareas de carga: recursos críticos que alimentan el porcentaje real del preloader.
 */
type Listener = () => void;

const state = {
  ready: false,
  tasks: new Map<string, boolean>(),
};

const readyListeners = new Set<Listener>();
const progressListeners = new Set<Listener>();

export const isAppReady = () => state.ready;

export const setAppReady = () => {
  if (state.ready) return;
  state.ready = true;
  readyListeners.forEach((l) => l());
};

/** Ejecuta `cb` cuando la app esté lista (inmediatamente si ya lo está). */
export const onAppReady = (cb: Listener) => {
  if (state.ready) {
    cb();
    return () => {};
  }
  readyListeners.add(cb);
  return () => readyListeners.delete(cb);
};

export const registerTask = (name: string) => {
  if (!state.tasks.has(name)) {
    state.tasks.set(name, false);
    progressListeners.forEach((l) => l());
  }
};

export const completeTask = (name: string) => {
  state.tasks.set(name, true);
  progressListeners.forEach((l) => l());
};

export const getProgress = () => {
  const total = state.tasks.size;
  if (total === 0) return 0;
  let done = 0;
  state.tasks.forEach((v) => (done += v ? 1 : 0));
  return done / total;
};

export const onProgress = (cb: Listener) => {
  progressListeners.add(cb);
  return () => progressListeners.delete(cb);
};

/** Escena WebGL del Hero: compartida entre el canvas y el ScrollTrigger del DOM. */
export const heroScene = {
  progress: 0, // 0 → 1 durante el pin del Hero
  intro: 0, // 0 → 1 animación de entrada
  visible: true,
};

/** Busto del Manifiesto: el ScrollTrigger del DOM escribe, el canvas lee. */
export const bustScene = {
  turn: 0, // 0 = de medio lado → 1 = de frente
};
