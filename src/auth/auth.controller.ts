import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpException,
  HttpStatus,
  Post,
  Req,
  Res,
  UnauthorizedException,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { AdminRole } from '@prisma/client';
import { AllowedRoles } from './roles.decorator.js';
import { CurrentUser, Public, SignInService } from '@nestjs/authentication';
import { AdminLoginDto } from './admin-login.dto.js';
import { CredentialsService } from './credentials.service.js';
import { LoginRateLimiter } from './login-rate-limiter.js';
import { LiveEventsService } from '../live-events/live-events.service.js';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly credentialsService: CredentialsService,
    private readonly signInService: SignInService,
    private readonly loginRateLimiter: LoginRateLimiter,
    private readonly liveEvents: LiveEventsService,
  ) {}

  @Public()
  @Post('sign-in')
  @HttpCode(200)
  async signIn(
    @Body() body: AdminLoginDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    // Limit per client IP and per target email, so neither one machine nor a
    // spread-out attack can try more than the allowed passwords per window.
    const limit = this.loginRateLimiter.consume([
      `ip:${req.ip}`,
      `email:${body.email.trim().toLowerCase()}`,
    ]);
    if (!limit.allowed) {
      res.setHeader('Retry-After', String(limit.retryAfterSeconds));
      throw new HttpException(
        `Too many login attempts. Try again in ${Math.ceil(limit.retryAfterSeconds / 60)} minute(s).`,
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    const admin = await this.credentialsService.verify(
      body.email,
      body.password,
    );

    if (!admin) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const { session } = await this.signInService.signIn(admin.id, {
      method: 'password',
    });

    return {
      admin,
      mfaRequired: session.mfa === 'pending',
    };
  }

  
  @AllowedRoles(
    AdminRole.owner,
    AdminRole.admin,
    AdminRole.staff,
    AdminRole.cashier,
    AdminRole.waiter,
  )
  @Post('sign-out')
  @HttpCode(200)
  async signOut(@CurrentUser() user: { id: string }) {
    await this.signInService.signOut();
    this.liveEvents.closeUser(Number(user.id));
    return { success: true };
  }


  @AllowedRoles(
    AdminRole.owner,
    AdminRole.admin,
    AdminRole.staff,
    AdminRole.cashier,
    AdminRole.waiter,
  )
  @Get('me')
  me(@CurrentUser() user: { id: string; name: string; email: string; role: AdminRole }) {
    return { id: user.id, name: user.name, email: user.email, role: user.role };
  }
}
