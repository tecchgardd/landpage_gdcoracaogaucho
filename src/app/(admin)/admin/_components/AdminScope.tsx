import type { LocalData } from '@/app/_shared/services/local/types';

export const citiesOf = (data: LocalData) => Array.from(new Set(data.groups.map(group => group.city).filter(Boolean))).sort((a, b) => a.localeCompare(b, 'pt-BR'));
