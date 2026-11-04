import { buildSeatingModel, type SeatingModelOptions } from './buildCatalogModel';

export function buildBoothSofa(options: SeatingModelOptions) {
  return buildSeatingModel('boothSofa', { ...options, shape: 'rect' });
}
