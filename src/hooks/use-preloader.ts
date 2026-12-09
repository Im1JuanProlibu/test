'use client';

import { useEffect, useRef } from 'react';
import { preloaderGrid, preloaderTiming as T } from '@/components/preloader/motion.config';
import { fitCanvas } from '@/components/preloader/pixel-canvas';
import {
  createPixelText,
  drawPixelText,
  TEXT_ROWS,
  updateShimmer,
} from '@/components/preloader/pixel-text';
import {
  createGrid,
  drawGridFront,
  type Grid,
  gridPath,
  paintWipeFront,
} from '@/components/preloader/pixel-transition';
import { createLogoGrid } from '@/components/preloader/logo-reveal';
import { setAppReady } from '@/lib/app-state';
import { gsap, ScrollTrigger } from '@/lib/gsap';
import { startScroll } from '@/lib/scroll';
import { useAssetProgress } from './use-asset-progress';

export const PRELOADER_SESSION_KEY = 'dpc:intro';

/** Ancho (en progreso) del frente de píxeles que anticipa la máscara del logo. */
const LOGO_FRONT = 0.09;

const firstVisit = () =>
  typeof document !== 'undefined' && document.documentElement.getAttribute('data-intro') !== 'seen';

/**
 * Orquesta el preloader con UNA timeline de GSAP:
 * 01 inicialización · 02 LOADING (progreso real) · 03 pixel dissolve ·
 * 04 revelación del logo original · presentación · 05 pixel wipe · 06 Hero.
 * Se muestra una vez por sesión; con movimiento reducido usa una versión
 * sin parpadeos ni desplazamientos. Limpia ticker, timelines y listeners.
 */
export function usePreloader() {
  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const logoRef = useRef<HTMLDivElement>(null);
  const statusRef = useRef<HTMLParagraphElement>(null);
  const enabled = firstVisit();
  const progress = useAssetProgress(enabled);

  useEffect(() => {
    const html = document.documentElement;
    const root = rootRef.current;
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    const logo = logoRef.current;
    const status = statusRef.current;

    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      html.setAttribute('data-loading', 'false');
      try {
        sessionStorage.setItem(PRELOADER_SESSION_KEY, '1');
      } catch {}
      if (root) root.style.pointerEvents = 'none';
      startScroll();
      setAppReady();
      requestAnimationFrame(() => ScrollTrigger.refresh());
    };
    const phase = (name: string) => {
      if (root) root.dataset.phase = name;
    };
    const hide = () => {
      phase('done');
      if (root) root.style.display = 'none';
    };

    const ctx = canvas?.getContext('2d') ?? null;
    if (!enabled || !root || !stage || !canvas || !logo || !ctx) {
      hide();
      finish();
      return;
    }

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const lowPower =
      (navigator.hardwareConcurrency ?? 8) <= 4 ||
      !!(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;

    const text = createPixelText('LOADING', lowPower ? 12 : 26);
    const svg = logo.querySelector('svg');
    const state = { init: 0, form: 0, dissolve: 0, reveal: 0, wipe: 0, load: 0 };
    let logoGrid: Grid | null = null;
    let wipeGrid: Grid | null = null;
    let logoBox = { x: 0, y: 0, w: 0 };
    let lastLogoPath = '';
    let lastWipe = -1;
    let introDone = false;
    let exiting = false;
    let lastTime = performance.now();
    const startedAt = lastTime;

    const measureLogo = () => {
      const r = logo.getBoundingClientRect();
      logoBox = { x: r.left, y: r.top, w: r.width };
    };
    const buildLogoGrid = () => {
      measureLogo();
      const cols = lowPower ? 28 : preloaderGrid.logoCols(window.innerWidth);
      return createLogoGrid(svg, logoBox.w, cols).then((g) => {
        logoGrid = g;
        lastLogoPath = '';
      });
    };
    const logoReady = buildLogoGrid();

    const announce = (message: string) => {
      if (status) status.textContent = message;
    };

    // ── Render (un único bucle, solo mientras el preloader existe) ──────────
    const render = () => {
      const now = performance.now();
      const dt = Math.min(0.1, (now - lastTime) / 1000);
      lastTime = now;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      if (fitCanvas(canvas, preloaderGrid.maxDpr(vw))) measureLogo();

      // Progreso real, suavizado (sin porcentajes simulados). Salida segura.
      const timedOut = (now - startedAt) / 1000 > T.maxWait;
      const target = timedOut ? 1 : progress.current;
      state.load += (target - state.load) * (1 - Math.exp(-dt * 7));
      if (target - state.load < 0.004) state.load = target;
      if (!reduced) updateShimmer(text, dt);

      ctx.clearRect(0, 0, vw, vh);

      // LOADING
      if (state.dissolve < 1) {
        const tw = preloaderGrid.textWidth(vw);
        const cell = Math.max(3, Math.floor(tw / text.cols));
        drawPixelText(ctx, text, {
          x: Math.round((vw - cell * text.cols) / 2),
          y: Math.round((vh - cell * TEXT_ROWS) / 2),
          cell,
          init: state.init,
          form: state.form,
          load: state.load,
          dissolve: state.dissolve,
          time: now / 1000,
          reduced,
        });
      }

      // Máscara del logo (clip-path externo) + píxeles de frente
      if (logoGrid && !reduced && state.reveal > 0) {
        const path = state.reveal >= 1 ? 'none' : gridPath(logoGrid, state.reveal, true);
        if (path !== lastLogoPath) {
          logo.style.clipPath = path;
          lastLogoPath = path;
        }
        drawGridFront(ctx, logoGrid, state.reveal, logoBox.x, logoBox.y, LOGO_FRONT);
      }

      // Pixel wipe hacia el Hero
      if (wipeGrid && state.wipe > 0) {
        if (state.wipe !== lastWipe) {
          stage.style.clipPath = gridPath(wipeGrid, state.wipe, false);
          lastWipe = state.wipe;
        }
        drawGridFront(ctx, wipeGrid, state.wipe, 0, 0, 0.06);
      }

      if (introDone && !exiting && state.load >= 1) exit();
    };

    // ── Fases 01–02 ─────────────────────────────────────────────────────────
    phase('loading');
    const intro = gsap.timeline({ onComplete: () => (introDone = true) });
    if (reduced) {
      state.init = 1;
      state.form = 1;
      intro.to({}, { duration: 0.3 });
    } else {
      intro
        .to(state, { init: 1, duration: T.init, ease: 'none' }, 0)
        .to(state, { form: 1, duration: T.form + 0.25, ease: 'none' }, T.init * 0.7);
    }

    // ── Fases 03–06 ─────────────────────────────────────────────────────────
    let outro: gsap.core.Timeline | null = null;
    const exit = () => {
      exiting = true;
      phase('reveal');
      announce('Experiencia cargada');
      void logoReady.then(() => {
        if (!root?.isConnected) return;
        measureLogo();
        const vw = window.innerWidth;
        const vh = window.innerHeight;

        if (reduced) {
          // Alternativa sin movimiento: LOADING → logo → página, solo con fundidos cortos
          logo.style.clipPath = 'none';
          outro = gsap
            .timeline({ onComplete: hide })
            .set(state, { dissolve: 1 })
            .fromTo(logo, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.35, ease: 'power1.out' })
            .add(finish, `+=${T.logoHold}`)
            .to(stage, { autoAlpha: 0, duration: 0.45, ease: 'power1.inOut' });
          return;
        }

        // Pixel wipe: frente cuadrado que nace en el cuadro verde del logotipo
        const sx = logoBox.w / 859;
        const cell = preloaderGrid.wipeCell(vw);
        wipeGrid = createGrid({
          width: vw,
          height: vh,
          cell,
          originX: logoBox.x + 775 * sx,
          originY: logoBox.y + 60 * sx,
          jitter: 0.24,
        });
        paintWipeFront(wipeGrid);

        const revealAt = T.revealOverlap;
        const wipeAt = revealAt + T.logoReveal + T.logoHold;
        outro = gsap
          .timeline({
            onComplete: () => {
              hide();
              gsap.ticker.remove(render);
            },
          })
          .to(state, { dissolve: 1, duration: T.dissolve, ease: 'none' }, 0)
          // Hasta 1 + ancho del frente: la estela de los últimos bloques se apaga del todo
          .to(
            state,
            { reveal: 1 + LOGO_FRONT, duration: T.logoReveal, ease: 'power2.inOut' },
            revealAt,
          )
          .add(() => phase('logo'), revealAt + T.logoReveal)
          .add(() => phase('wipe'), wipeAt)
          .to(state, { wipe: 1.07, duration: T.wipe, ease: 'power1.inOut' }, wipeAt)
          // El Hero empieza a entrar bajo los bloques: una sola animación continua
          .add(finish, wipeAt + T.wipe * T.heroCue);
      });
    };

    gsap.ticker.add(render);

    return () => {
      gsap.ticker.remove(render);
      intro.kill();
      outro?.kill();
    };
    // Las refs son estables; el efecto debe ejecutarse una sola vez.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { root: rootRef, stage: stageRef, canvas: canvasRef, logo: logoRef, status: statusRef };
}
