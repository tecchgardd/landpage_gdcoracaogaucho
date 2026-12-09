import { defineConfig, globalIgnores } from 'eslint/config';
import nextCoreWebVitals from 'eslint-config-next/core-web-vitals';

// As regras do React Compiler (react-hooks v7) chegaram com o Next 16 e acusam padrões antigos do projeto:
// ficam como aviso até o código ser revisado, em vez de travar o build.
const compilerRules = ['set-state-in-effect', 'refs', 'purity', 'immutability'];

export default defineConfig([
  globalIgnores(['.next/**', '.next-*/**', '.data/**', '.playwright-cli/**','out/**', '.agents/**', '.claude/**', 'public/**', 'src/generated/**', 'next-env.d.ts', 'scripts/auditoria-mobile/**']),
  ...nextCoreWebVitals,
  { rules: Object.fromEntries(compilerRules.map(rule => [`react-hooks/${rule}`, 'warn'])) }
]);
