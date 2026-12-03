export const localDataMode = process.env.NEXT_PUBLIC_DATA_MODE !== 'api';

export class LocalError extends Error {
  constructor(message: string, public status = 400, public code?: string, public details?: unknown) {
    super(message);
  }
}
