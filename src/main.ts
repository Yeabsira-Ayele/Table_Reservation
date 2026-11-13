import 'dotenv/config'; // must load first: app.module reads process.env when imported
import { NestFactory } from '@nestjs/core';
import { Logger, ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module.js';

function requireEnv(name: string) {
  if (!process.env[name]) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
}

async function bootstrap() {
  requireEnv('DATABASE_URL');
  if (process.env.NODE_ENV === 'production') {
    requireEnv('NEXT_CACHE_REVALIDATION_URL');
    requireEnv('PUBLIC_CACHE_REVALIDATION_SECRET');
  }

  const app = await NestFactory.create(AppModule);

  // Behind a reverse proxy / load balancer (Render, Railway, Nginx...), trust it so
  // secure cookies and client IPs work correctly.
  if (process.env.TRUST_PROXY === 'true') {
    (app.getHttpAdapter().getInstance() as { set: (k: string, v: unknown) => void }).set(
      'trust proxy',
      1,
    );
  }

  const origins = (process.env.CORS_ORIGINS ?? '')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);
  app.enableCors({
    origin: origins.length ? origins : false,
    credentials: true,
    exposedHeaders: ['Retry-After', 'X-Public-Cache-Invalidation'],
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  app.enableShutdownHooks();

  const port = Number(process.env.PORT ?? 3001);
  await app.listen(port || 3001, '0.0.0.0');
  new Logger('Bootstrap').log(`Listening on port ${port}`);
}

await bootstrap();
