export const localDataMode = process.env.NEXT_PUBLIC_DATA_MODE !== 'api';
// "server": as mesmas regras rodam nas rotas do Next (src/app/api/painel) e gravam no Postgres; o navegador não guarda dados.
export const serverDataMode = process.env.NEXT_PUBLIC_DATA_MODE === 'server';
// Só a demonstração guarda dados no navegador (localStorage).
export const browserDataMode = localDataMode && !serverDataMode;

export class LocalError extends Error {
  constructor(message: string, public status = 400, public code?: string, public details?: unknown) {
    super(message);
  }
}
