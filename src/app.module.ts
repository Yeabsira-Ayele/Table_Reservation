import { Module } from '@nestjs/common';
import { AuthenticationModule } from '@nestjs/authentication';
import { AuthModule } from './auth/auth.module.js';
import { HealthController } from './health.controller.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { TablesModule } from './tables/tables.module.js';
import { ReservationsModule } from './reservations/reservations.module.js';
import { AdminModule } from './admin/admin.module.js';

const trustedOrigins = (process.env.CORS_ORIGINS ?? '')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

// Browser on a different site than the API -> cookie must be SameSite=None (needs HTTPS).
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
    AdminModule, // Add this
  ],
  controllers: [HealthController],
})
export class AppModule {}