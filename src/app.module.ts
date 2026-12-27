import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { AuthenticationModule } from '@nestjs/authentication';
import { PrismaModule } from './prisma/prisma.module.js';
import { AuthModule } from './auth/auth.module.js';
import { RolePolicyGuard } from './auth/role-policy.guard.js';
import { TablesModule } from './tables/tables.module.js';
import { ReservationsModule } from './reservations/reservations.module.js';
import { SceneModule } from './scene/scene.module.js';
import { HealthController } from './health.controller.js';
import { AdminModule } from './admin/admin.module.js';
import { LayoutModule } from './layout/layout.module.js';
import { ContentModule } from './content/content.module.js';
import { CatalogModule } from './catalog/catalog.module.js';
import { SettingsModule } from './settings/settings.module.js';
import { HotelModule } from './hotel/hotel.module.js';
import { StaffAccountsModule } from './staff-accounts/staff-accounts.module.js';
import { OrdersModule } from './orders/orders.module.js';
import { SettlementsModule } from './settlements/settlements.module.js';
import { ReportsModule } from './reports/reports.module.js';
import { LiveEventsModule } from './live-events/live-events.module.js';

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
    LiveEventsModule,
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
    StaffAccountsModule,
    OrdersModule,
    SettlementsModule,
    ReportsModule,
  ],
  controllers: [HealthController],
  providers: [
    {
      provide: APP_GUARD,
      useClass: RolePolicyGuard,
    },
  ],
})
export class AppModule {}
