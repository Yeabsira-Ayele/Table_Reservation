-- CreateTable
CREATE TABLE "SESSIONS" (
    "session_id" VARCHAR(255) NOT NULL,
    "admin_id" INTEGER NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL,
    "expires_at" TIMESTAMPTZ(3) NOT NULL,
    "last_active_at" TIMESTAMPTZ(3) NOT NULL,
    "mfa" VARCHAR(20),
    "metadata" JSONB,

    CONSTRAINT "SESSIONS_pkey" PRIMARY KEY ("session_id")
);

-- CreateIndex
CREATE INDEX "SESSIONS_admin_id_idx" ON "SESSIONS"("admin_id");

-- CreateIndex
CREATE INDEX "SESSIONS_expires_at_idx" ON "SESSIONS"("expires_at");

-- AddForeignKey
ALTER TABLE "SESSIONS" ADD CONSTRAINT "SESSIONS_admin_id_fkey" FOREIGN KEY ("admin_id") REFERENCES "ADMIN"("admin_id") ON DELETE CASCADE ON UPDATE CASCADE;
