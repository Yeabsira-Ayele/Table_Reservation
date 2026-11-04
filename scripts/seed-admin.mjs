import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { PasswordHasher } from '@nestjs/authentication';

const prisma = new PrismaClient();
const passwordHasher = new PasswordHasher();

async function main() {
  const name = process.env.ADMIN_NAME;
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;

  if (!name || !email || !password) {
    throw new Error('ADMIN_NAME, ADMIN_EMAIL, or ADMIN_PASSWORD is missing.');
  }

  if (password.length < 4) {
    throw new Error('Admin password must be at least 4 characters.');
  }

  const hashed_password = await passwordHasher.hash(password);

  const admin = await prisma.admin.upsert({
    where: { email },
    update: {
      name,
      hashed_password,
      is_active: true,
    },
    create: {
      name,
      email,
      hashed_password,
      is_active: true,
      role: 'admin',
    },
  });

  console.log('ADMIN SEEDED SUCCESSFULLY');
  console.log({
    id: admin.admin_id,
    role: admin.role,
    active: admin.is_active,
  });
}

main()
  .catch((error) => {
    console.error('ADMIN SEED FAILED:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
