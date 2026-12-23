import { Injectable } from '@nestjs/common';
import { PasswordHasher } from '@nestjs/authentication';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class CredentialsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly passwordHasher: PasswordHasher,
  ) {}

  async verify(email: string, password: string) {
    const admin = await this.prisma.admin.findUnique({
      where: { email: email.trim().toLowerCase() },
    });

    // Always run verify (even for an unknown email) so timing doesn't leak which emails exist.
    const valid = await this.passwordHasher.verify(
      password,
      admin?.hashed_password,
    );

    if (!admin || !admin.is_active || !valid) {
      return null;
    }

    return {
      id: String(admin.admin_id),
      name: admin.name,
      email: admin.email,
      role: admin.role,
    };
  }
}
