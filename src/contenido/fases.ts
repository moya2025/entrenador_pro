import type { Momento } from '../modelo';
/** Cómo se agrupan los momentos en la revisión. El calentamiento y el partido no cuentan como fase. */
export const GRUPOS_FASE: Partial<Record<Momento, string>> = { org_def: 'Defensa', tr_def: 'Al perderla', tr_of: 'Al robar', org_of: 'Con balón', finalizacion: 'Con balón', abp: 'Balón parado' };
