# Logo — origen e integridad

**Regla del proyecto: el logo original no se modifica.** No se redibuja, no se
cambian proporciones ni tipografías y no se recrea con texto o fuentes.

## Origen

Los vectores se exportaron directamente del archivo de Figma
_Logo 2.0 by Andrea y Juan – Editable_ (`AFouHxoWqSiLnzUl1MPcdg`), nodos del
logotipo en sus dos versiones de color:

| Archivo                             | Contenido                               | SHA-256                                                            |
| ----------------------------------- | --------------------------------------- | ------------------------------------------------------------------ |
| `public/brand/logo-full-lime.svg`   | Logo completo, acento neón (#C8FF00)    | `969153a7874151e08bfc3dba9812a7c8bf13c112bd214e2d0e1a85d7d0162768` |
| `public/brand/logo-full-purple.svg` | Logo completo, acento violeta (#7C3AED) | `27b0efd05748160b927a1a54867a3ba917829d1f1990b3a103c356b9b1a9d4cb` |
| `public/brand/mark-lime.svg`        | Isotipo "2.0" + cuadro, neón            | `c04a5005440f0e6d2bd418a5bc3666ae65bf3eb828990a89885cdab22ee18369` |
| `public/brand/mark-purple.svg`      | Isotipo "2.0" + cuadro, violeta         | `6b1eb12b0ef0de8e4013636d4d82ec27bc1636df220c4b3dfcd20a4c27e13e55` |

La firma "by Andrea y Juan" viene del mismo archivo (Montserrat Light + SemiBold
63 px) **ya convertida a contornos por Figma**; se usa ese trazado exacto. Se
probó regenerarla con la fuente y no coincidía al píxel, así que se descartó.

Verificar en cualquier momento:

```bash
sha256sum public/brand/*.svg
```

## Uso en código

`pnpm brand:generate` lee `logo-full-lime.svg` y escribe
`src/components/brand/logo-data.ts` con los `d` de cada pieza (cero, dos, punto,
cuadro, líneas y firma) **sin alterar coordenadas**. El componente
`src/components/brand/logo.tsx` los compone en el mismo `viewBox` (859 × 445) y
solo cambia el color del acento según la variante (lime / violeta), igual que
las dos versiones oficiales.

El preloader usa este mismo componente y lo revela con un `clip-path` externo de
bloques (la máscara se anima, el SVG no): mismo `viewBox`, escala uniforme por
ancho y relación de aspecto original. Una prueba automática verifica el
`viewBox` y la proporción durante la animación.

## Recursos derivados

Favicon, `icon.svg`, `apple-icon.png` e imágenes Open Graph (`pnpm og:generate`)
insertan el isotipo/logo original escalado proporcionalmente sobre fondo
Digital Black. No lo recortan ni lo deforman.

## Cómo reemplazarlo

Si el logo cambia oficialmente: exporta los nuevos SVG desde Figma con los
mismos nombres en `public/brand/`, ejecuta `pnpm brand:generate` y
`pnpm og:generate`, y actualiza la tabla de hashes de este documento.
