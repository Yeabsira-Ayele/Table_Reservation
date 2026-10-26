/*
  Warnings:

  - You are about to drop the `Reservation` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Table` table. If the table is not empty, all the data it contains will be lost.

*/
-- CreateEnum
CREATE TYPE "TableStatus" AS ENUM ('available', 'unavailable');

-- DropForeignKey
ALTER TABLE "Reservation" DROP CONSTRAINT "Reservation_tableId_fkey";

-- DropTable
DROP TABLE "Reservation";

-- DropTable
DROP TABLE "Table";

-- CreateTable
CREATE TABLE "ADMIN" (
    "admin_id" SERIAL NOT NULL,
    "name" VARCHAR(50) NOT NULL,
    "email" VARCHAR(50) NOT NULL,
    "hashed_password" VARCHAR(255) NOT NULL,

    CONSTRAINT "ADMIN_pkey" PRIMARY KEY ("admin_id")
);

-- CreateTable
CREATE TABLE "CUSTOMERS" (
    "customer_id" SERIAL NOT NULL,
    "first_name" VARCHAR(50) NOT NULL,
    "last_name" VARCHAR(50) NOT NULL,
    "phone_number" VARCHAR(20) NOT NULL,
    "email" VARCHAR(100),

    CONSTRAINT "CUSTOMERS_pkey" PRIMARY KEY ("customer_id")
);

-- CreateTable
CREATE TABLE "TABLES" (
    "table_id" SERIAL NOT NULL,
    "name" VARCHAR(50) NOT NULL,
    "seating_capacity" INTEGER NOT NULL,
    "status" "TableStatus" NOT NULL,

    CONSTRAINT "TABLES_pkey" PRIMARY KEY ("table_id")
);

-- CreateTable
CREATE TABLE "RESERVATIONS" (
    "reservation_id" SERIAL NOT NULL,
    "customer_id" INTEGER NOT NULL,
    "table_id" INTEGER NOT NULL,
    "reservation_date" DATE NOT NULL,
    "reservation_time" TIME NOT NULL,
    "special_requests" TEXT,
    "created_at" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RESERVATIONS_pkey" PRIMARY KEY ("reservation_id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ADMIN_email_key" ON "ADMIN"("email");

-- CreateIndex
CREATE UNIQUE INDEX "CUSTOMERS_phone_number_key" ON "CUSTOMERS"("phone_number");

-- CreateIndex
CREATE INDEX "RESERVATIONS_reservation_date_idx" ON "RESERVATIONS"("reservation_date");

-- CreateIndex
CREATE INDEX "RESERVATIONS_customer_id_idx" ON "RESERVATIONS"("customer_id");

-- CreateIndex
CREATE UNIQUE INDEX "RESERVATIONS_table_id_reservation_date_reservation_time_key" ON "RESERVATIONS"("table_id", "reservation_date", "reservation_time");

-- AddForeignKey
ALTER TABLE "RESERVATIONS" ADD CONSTRAINT "RESERVATIONS_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "CUSTOMERS"("customer_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RESERVATIONS" ADD CONSTRAINT "RESERVATIONS_table_id_fkey" FOREIGN KEY ("table_id") REFERENCES "TABLES"("table_id") ON DELETE RESTRICT ON UPDATE CASCADE;
