import { buildSeatingModel, type SeatingModelOptions } from './buildCatalogModel';

export function buildOakBistro(options: SeatingModelOptions) {
  return buildSeatingModel('oakBistro', { ...options, shape: 'round' });
}
