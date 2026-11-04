/*
  Warnings:

  - A unique constraint covering the columns `[confirmation_code]` on the table `booking_groups` will be added. If there are existing duplicate values, this will fail.
  - The required column `confirmation_code` was added to the `booking_groups` table with a prisma-level default value. This is not possible if the table is not empty. Please add this column as optional, then populate it before making it required.
  - Made the column `guest_phone` on table `booking_groups` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "booking_groups" ADD COLUMN     "confirmation_code" TEXT NOT NULL,
ADD COLUMN     "customer_id" UUID,
ALTER COLUMN "guest_phone" SET NOT NULL;

-- CreateTable
CREATE TABLE "customers" (
    "id" UUID NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "phone" VARCHAR(20) NOT NULL,
    "email" VARCHAR(100),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "customers_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "customers_phone_key" ON "customers"("phone");

-- CreateIndex
CREATE INDEX "customers_email_idx" ON "customers"("email");

-- CreateIndex
CREATE UNIQUE INDEX "booking_groups_confirmation_code_key" ON "booking_groups"("confirmation_code");

-- CreateIndex
CREATE INDEX "booking_groups_customer_id_idx" ON "booking_groups"("customer_id");

-- CreateIndex
CREATE INDEX "booking_groups_guest_phone_idx" ON "booking_groups"("guest_phone");

-- AddForeignKey
ALTER TABLE "booking_groups" ADD CONSTRAINT "booking_groups_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "customers"("id") ON DELETE SET NULL ON UPDATE CASCADE;
