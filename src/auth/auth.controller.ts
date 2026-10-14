import {
  Body,
  Controller,
  Get,
  HttpCode,
  Post,
  UnauthorizedException,
} from '@nestjs/common';
import { CurrentUser, Public, SignInService } from '@nestjs/authentication';
import { AdminLoginDto } from './admin-login.dto.js';
import { CredentialsService } from './credentials.service.js';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly credentialsService: CredentialsService,
    private readonly signInService: SignInService,
  ) {}

  @Public()
  @Post('sign-in')
  @HttpCode(200)
  async signIn(@Body() body: AdminLoginDto) {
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

  // Protected (no @Public): requires a valid session cookie.
  @Post('sign-out')
  @HttpCode(200)
  async signOut() {
    await this.signInService.signOut();
    return { success: true };
  }

  // Protected: returns the currently signed-in admin.
  @Get('me')
  me(@CurrentUser() user: { id: string; name: string; email: string }) {
    return { id: user.id, name: user.name, email: user.email };
  }
}
