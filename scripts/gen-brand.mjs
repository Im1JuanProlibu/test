#!/usr/bin/env node
/**
 * Genera src/components/brand/logo-data.ts a partir de los SVG ORIGINALES
 * exportados de Figma (public/brand/logo-full-lime.svg). No modifica ninguna
 * coordenada: solo separa las piezas para poder animarlas por separado.
 */
import { readFileSync, writeFileSync } from 'node:fs';
const svg = readFileSync('public/brand/logo-full-lime.svg', 'utf8');
const paths = [...svg.matchAll(/<path d="([^"]+)"/g)].map((m) => m[1]);
const rects = [...svg.matchAll(/<rect ([^/]+)\/>/g)].map((m) =>
  Object.fromEntries([...m[1].matchAll(/(\w+)="([^"]+)"/g)].map(([, k, v]) => [k, v])),
);
if (paths.length !== 4 || rects.length !== 3)
  throw new Error('Estructura inesperada del SVG del logo');
const num = (v) => (v === undefined ? 0 : Number(v));
const out = `/* Archivo generado por scripts/gen-brand.mjs — NO EDITAR A MANO.
 * Geometría original del logotipo 2.0 (Figma: "Logo 2.0 by Andrea y Juan – Editable").
 * viewBox completo: 0 0 859 445 · marca "2.0": x 53→837, y 0→348 */
export const LOGO_VIEWBOX = { width: 859, height: 445 } as const;
export const LOGO_ZERO = ${JSON.stringify(paths[0])};
export const LOGO_TWO = ${JSON.stringify(paths[1])};
export const LOGO_DOT = ${JSON.stringify(paths[2])};
export const LOGO_SIGNATURE = ${JSON.stringify(paths[3])};
export const LOGO_SQUARE = { x: ${num(rects[0].x)}, y: ${num(rects[0].y)}, width: ${num(rects[0].width)}, height: ${num(rects[0].height)} } as const;
export const LOGO_LINE_LEFT = { x: ${num(rects[1].x)}, y: ${num(rects[1].y)}, width: ${num(rects[1].width)}, height: ${num(rects[1].height)}, rx: ${num(rects[1].rx)} } as const;
export const LOGO_LINE_RIGHT = { x: ${num(rects[2].x)}, y: ${num(rects[2].y)}, width: ${num(rects[2].width)}, height: ${num(rects[2].height)}, rx: ${num(rects[2].rx)} } as const;
`;
writeFileSync('src/components/brand/logo-data.ts', out);
console.log('✓ src/components/brand/logo-data.ts');
