# ---- build ----
FROM node:22-slim AS build
WORKDIR /app
RUN apt-get update -y && apt-get install -y openssl && rm -rf /var/lib/apt/lists/*
COPY package*.json ./
RUN npm ci
COPY . .
# prisma.config.ts needs DATABASE_URL just to load, even though "generate" never connects.
# This placeholder is used only for this one command. The real value comes from Render at runtime.
RUN DATABASE_URL="postgresql://build:build@localhost:5432/build" npx prisma generate && npm run build && npm prune --omit=dev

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