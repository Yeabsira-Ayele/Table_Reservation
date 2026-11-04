import 'dotenv/config';
import { PasswordHasher } from '@nestjs/authentication';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const passwordHasher = new PasswordHasher();

async function main() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password) {
    throw new Error('ADMIN_EMAIL or ADMIN_PASSWORD missing from .env');
  }

  const admin = await prisma.admin.findUnique({
    where: { email },
  });

  if (!admin) {
    console.log('ADMIN NOT FOUND');
    return;
  }

  console.log('ADMIN FOUND');
  console.log({
    role: admin.role,
    active: admin.is_active,
  });

  const matches = await passwordHasher.verify(password, admin.hashed_password);

  console.log(matches ? 'PASSWORD MATCHES' : 'PASSWORD DOES NOT MATCH');
}

main()
  .catch((error) => {
    console.error('ADMIN CHECK FAILED:', error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
