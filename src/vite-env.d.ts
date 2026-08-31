/// <reference types="vite/client" />

/* Vite's client types cover the CSS side-effect imports in main.tsx
   (`import './styles/base.css'`) and import.meta.env. Without this
   reference `tsc -b` fails those imports with TS2307. */
