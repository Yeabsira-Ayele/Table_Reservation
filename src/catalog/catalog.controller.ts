import { Controller, Get } from '@nestjs/common';
import { Public } from '@nestjs/authentication';
import { ITEM_CATALOG } from './item-catalog.js';

@Controller()
export class CatalogController {
  @Public()
  @Get('catalog')
  getPublicCatalog() {
    return ITEM_CATALOG;
  }

  @Get('admin/catalog')
  getAdminCatalog() {
    return ITEM_CATALOG;
  }
}
