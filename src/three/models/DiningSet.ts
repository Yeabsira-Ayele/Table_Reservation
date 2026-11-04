import { buildSeatingModel, type SeatingModelOptions } from './buildCatalogModel';

export function buildDiningSet(options: SeatingModelOptions) {
  return buildSeatingModel('diningSet', { ...options, shape: 'rect' });
}
