export const cn = (...classes: Array<string | false | null | undefined>) =>
  classes.filter(Boolean).join(' ');

export const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v));

export const absoluteUrl = (base: string, path = '/') => `${base}${path === '/' ? '' : path}`;
