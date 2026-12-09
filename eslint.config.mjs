import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    // React Three Fiber: mutar uniforms/objetos de three dentro de useFrame es el
    // patrón documentado (no pasa por el estado de React). El React Compiler no
    // está activado en este proyecto, así que estas reglas no aplican aquí.
    files: ['src/components/webgl/**/*.{ts,tsx}'],
    rules: {
      'react-hooks/immutability': 'off',
      'react-hooks/purity': 'off',
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    '.next/**',
    'out/**',
    'build/**',
    'next-env.d.ts',
    'scripts/.asset-cache.json',
    'playwright-report/**',
    'test-results/**',
    '.wrangler/**',
  ]),
]);

export default eslintConfig;
