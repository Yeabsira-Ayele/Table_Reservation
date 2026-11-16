
import { Module } from '@nestjs/common';
import { SceneModule } from './scene/scene.module.js';
import { AuthenticationModule } from '@nestjs/authentication';
import { AuthModule } from './auth/auth.module.js';
import { HealthController } from './health.controller.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { TablesModule } from './tables/tables.module.js';
import { ReservationsModule } from './reservations/reservations.module.js';
import { AdminModule } from './admin/admin.module.js';
import { LayoutModule } from './layout/layout.module.js';
import { ContentModule } from './content/content.module.js';
import { CatalogModule } from './catalog/catalog.module.js';
import { SettingsModule } from './settings/settings.module.js';
import { HotelModule } from './hotel/hotel.module.js';

const trustedOrigins = (process.env.CORS_ORIGINS ?? '')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

const crossSite = process.env.COOKIE_SAMESITE === 'none';

@Module({
  imports: [
    AuthenticationModule.forRoot({
      session: {
        absoluteTtl: '14d',
        idleTtl: '3d',
        trustedOrigins,
        cookie: {
          secure: process.env.COOKIE_SECURE !== 'false',
          sameSite: crossSite ? 'none' : 'lax',
        },
        metadata: (req) => ({
          userAgent: req.headers['user-agent'],
          ip: req.ip,
        }),
      },
    }),
    PrismaModule,
    AuthModule,
    TablesModule,
    ReservationsModule,
    AdminModule,
    LayoutModule,
    ContentModule,
    SceneModule,
    CatalogModule,
    SettingsModule,
    HotelModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
