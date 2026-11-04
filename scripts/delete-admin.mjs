
import 'dotenv/config';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Connecting to database...');

  const result = await prisma.admin.deleteMany({
    where: {
      email: 'admin@gmail.com',
    },
  });

  console.log('Deleted admins:', result.count);
}

main()
  .catch((error) => {
    console.error('DELETE FAILED:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
