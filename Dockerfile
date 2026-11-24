# ---- build ----
FROM node:22-slim AS build
WORKDIR /app
RUN apt-get update -y && apt-get install -y openssl && rm -rf /var/lib/apt/lists/*
COPY package*.json ./
RUN npm ci
COPY . .
# Prisma config needs both URLs during generation and dependency pruning.
# These placeholders are only for the build; Render supplies the real runtime URLs.
RUN export DATABASE_URL="postgresql://build:build@localhost:5432/build" DIRECT_URL="postgresql://build:build@localhost:5432/build" \
    && npx prisma generate \
    && npm run build \
    && npm prune --omit=dev

# ---- run ----
FROM node:22-slim
WORKDIR /app
ENV NODE_ENV=production
RUN apt-get update -y && apt-get install -y openssl && rm -rf /var/lib/apt/lists/*
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY --from=build /app/prisma ./prisma
COPY --from=build /app/prisma.config.ts ./prisma.config.ts
COPY --from=build /app/package*.json ./
USER node
EXPOSE 3000
# Apply DB migrations, then start the API.
CMD ["sh", "-c", "npx prisma migrate deploy && node dist/main.js"]