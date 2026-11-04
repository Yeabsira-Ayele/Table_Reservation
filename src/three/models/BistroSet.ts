import { buildSeatingModel, type SeatingModelOptions } from './buildCatalogModel';

export function buildBistroSet(options: SeatingModelOptions) {
  return buildSeatingModel('bistroSet', { ...options, shape: 'round' });
}
