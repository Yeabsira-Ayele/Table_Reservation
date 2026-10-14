// Creates (or updates) the default admin account in the ADMIN table.
// Run with:  npm run seed
import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { PasswordHasher } from '@nestjs/authentication';

const ADMIN = {
  name: 'admin',
  email: 'admin@gmail.com',
  password: 'admin123',
};

const prisma = new PrismaClient();
// Same hasher (scrypt) the login uses, so the stored hash verifies at sign-in.
const hasher = new PasswordHasher();

try {
  const hashed_password = await hasher.hash(ADMIN.password);

  const admin = await prisma.admin.upsert({
    where: { email: ADMIN.email },
    update: { name: ADMIN.name, hashed_password },
    create: { name: ADMIN.name, email: ADMIN.email, hashed_password },
  });

  console.log(`Admin ready: id=${admin.admin_id} email=${admin.email} name=${admin.name}`);
} finally {
  await prisma.$disconnect();
}
