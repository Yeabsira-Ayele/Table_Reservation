import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller.js';
import { CredentialsService } from './credentials.service.js';
import { LoginRateLimiter } from './login-rate-limiter.js';
import { PrismaSessionStore } from './prisma-session.store.js';
import { SessionAuth } from './session-auth.provider.js';

// PrismaModule is global, so PrismaService is available here.
@Module({
  controllers: [AuthController],
  providers: [CredentialsService, SessionAuth, PrismaSessionStore, LoginRateLimiter],
})
export class AuthModule {}
