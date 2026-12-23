-- Additive migration for cashier & waiter orders, split/partial payments, voids, settlements, and shortages.
-- AlterEnum
ALTER TYPE "AdminRole" ADD VALUE IF NOT EXISTS 'cashier';
ALTER TYPE "AdminRole" ADD VALUE IF NOT EXISTS 'waiter';

-- CreateEnum
CREATE TYPE "OrderStatus" AS ENUM ('open', 'served', 'voided');
CREATE TYPE "PaymentStatus" AS ENUM ('unpaid', 'partial', 'paid');
CREATE TYPE "PaymentMethod" AS ENUM ('cash', 'card', 'transfer', 'mobile_money');
CREATE TYPE "PaymentCollector" AS ENUM ('waiter', 'cashier');
CREATE TYPE "ShortageStatus" AS ENUM ('none', 'open', 'resolved');
CREATE TYPE "ShortageResolutionType" AS ENUM ('paid_back', 'salary_deduction', 'waived');

-- CreateTable
CREATE TABLE "orders" (
    "id" UUID NOT NULL,
    "order_number" SERIAL NOT NULL,
    "client_order_key" VARCHAR(128) NOT NULL,
    "business_date" DATE NOT NULL,
    "waiter_id" INTEGER NOT NULL,
    "table_id" UUID,
    "booking_group_id" UUID,
    "notes" VARCHAR(500),
    "order_status" "OrderStatus" NOT NULL DEFAULT 'open',
    "payment_status" "PaymentStatus" NOT NULL DEFAULT 'unpaid',
    "total_amount" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "paid_amount" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "served_at" TIMESTAMPTZ(3),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,
    CONSTRAINT "orders_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "order_items" (
    "id" UUID NOT NULL,
    "order_id" UUID NOT NULL,
    "food_item_id" INTEGER,
    "name_snapshot" VARCHAR(100) NOT NULL,
    "unit_price_snapshot" DECIMAL(10,2) NOT NULL,
    "quantity" INTEGER NOT NULL,
    "note" VARCHAR(250),
    "removed_at" TIMESTAMPTZ(3),
    "removed_by_id" INTEGER,
    "removal_reason" VARCHAR(300),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,
    CONSTRAINT "order_items_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "waiter_settlements" (
    "id" UUID NOT NULL,
    "business_date" DATE NOT NULL,
    "waiter_id" INTEGER NOT NULL,
    "settled_by_id" INTEGER NOT NULL,
    "expected_amount" DECIMAL(10,2) NOT NULL,
    "submitted_amount" DECIMAL(10,2) NOT NULL,
    "variance" DECIMAL(10,2) NOT NULL,
    "shortage_status" "ShortageStatus" NOT NULL DEFAULT 'none',
    "resolved_amount" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "acknowledged_unpaid_count" INTEGER NOT NULL DEFAULT 0,
    "acknowledged_unpaid_order_ids" JSONB,
    "note" VARCHAR(500),
    "settled_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "waiter_settlements_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "order_payments" (
    "id" UUID NOT NULL,
    "client_payment_key" VARCHAR(128) NOT NULL,
    "order_id" UUID NOT NULL,
    "amount" DECIMAL(10,2) NOT NULL,
    "method" "PaymentMethod" NOT NULL,
    "collected_by" "PaymentCollector" NOT NULL,
    "reference" VARCHAR(120),
    "recorded_by_id" INTEGER NOT NULL,
    "recorded_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "settlement_id" UUID,
    "reversed_at" TIMESTAMPTZ(3),
    "reversed_by_id" INTEGER,
    "reversal_reason" VARCHAR(300),
    CONSTRAINT "order_payments_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "order_voids" (
    "id" UUID NOT NULL,
    "order_id" UUID NOT NULL,
    "reason" VARCHAR(300) NOT NULL,
    "had_payments" BOOLEAN NOT NULL DEFAULT false,
    "voided_amount" DECIMAL(10,2) NOT NULL,
    "voided_paid_amount" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "voided_by_id" INTEGER NOT NULL,
    "voided_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "order_voids_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "shortage_resolutions" (
    "id" UUID NOT NULL,
    "settlement_id" UUID NOT NULL,
    "resolution_type" "ShortageResolutionType" NOT NULL,
    "amount" DECIMAL(10,2) NOT NULL,
    "note" VARCHAR(500) NOT NULL,
    "resolved_by_id" INTEGER NOT NULL,
    "resolved_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "shortage_resolutions_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "orders_order_number_key" ON "orders"("order_number");
CREATE UNIQUE INDEX "orders_client_order_key_key" ON "orders"("client_order_key");
CREATE INDEX "orders_business_date_waiter_id_idx" ON "orders"("business_date", "waiter_id");
CREATE INDEX "orders_order_status_payment_status_idx" ON "orders"("order_status", "payment_status");
CREATE INDEX "orders_waiter_id_created_at_idx" ON "orders"("waiter_id", "created_at");
CREATE INDEX "order_items_order_id_removed_at_idx" ON "order_items"("order_id", "removed_at");
CREATE UNIQUE INDEX "order_payments_client_payment_key_key" ON "order_payments"("client_payment_key");
CREATE INDEX "order_payments_order_id_reversed_at_idx" ON "order_payments"("order_id", "reversed_at");
CREATE INDEX "order_payments_settlement_id_idx" ON "order_payments"("settlement_id");
CREATE INDEX "order_payments_collected_by_settlement_id_reversed_at_idx" ON "order_payments"("collected_by", "settlement_id", "reversed_at");
CREATE UNIQUE INDEX "order_voids_order_id_key" ON "order_voids"("order_id");
CREATE INDEX "waiter_settlements_business_date_waiter_id_idx" ON "waiter_settlements"("business_date", "waiter_id");
CREATE INDEX "waiter_settlements_waiter_id_shortage_status_idx" ON "waiter_settlements"("waiter_id", "shortage_status");
CREATE INDEX "shortage_resolutions_settlement_id_idx" ON "shortage_resolutions"("settlement_id");

-- AddForeignKey
ALTER TABLE "orders" ADD CONSTRAINT "orders_waiter_id_fkey" FOREIGN KEY ("waiter_id") REFERENCES "ADMIN"("admin_id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "orders" ADD CONSTRAINT "orders_table_id_fkey" FOREIGN KEY ("table_id") REFERENCES "items"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "orders" ADD CONSTRAINT "orders_booking_group_id_fkey" FOREIGN KEY ("booking_group_id") REFERENCES "booking_groups"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "order_items" ADD CONSTRAINT "order_items_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "orders"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "order_items" ADD CONSTRAINT "order_items_food_item_id_fkey" FOREIGN KEY ("food_item_id") REFERENCES "FOOD_ITEMS"("food_id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "order_items" ADD CONSTRAINT "order_items_removed_by_id_fkey" FOREIGN KEY ("removed_by_id") REFERENCES "ADMIN"("admin_id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "waiter_settlements" ADD CONSTRAINT "waiter_settlements_waiter_id_fkey" FOREIGN KEY ("waiter_id") REFERENCES "ADMIN"("admin_id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "waiter_settlements" ADD CONSTRAINT "waiter_settlements_settled_by_id_fkey" FOREIGN KEY ("settled_by_id") REFERENCES "ADMIN"("admin_id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "order_payments" ADD CONSTRAINT "order_payments_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "orders"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "order_payments" ADD CONSTRAINT "order_payments_recorded_by_id_fkey" FOREIGN KEY ("recorded_by_id") REFERENCES "ADMIN"("admin_id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "order_payments" ADD CONSTRAINT "order_payments_settlement_id_fkey" FOREIGN KEY ("settlement_id") REFERENCES "waiter_settlements"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "order_payments" ADD CONSTRAINT "order_payments_reversed_by_id_fkey" FOREIGN KEY ("reversed_by_id") REFERENCES "ADMIN"("admin_id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "order_voids" ADD CONSTRAINT "order_voids_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "orders"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "order_voids" ADD CONSTRAINT "order_voids_voided_by_id_fkey" FOREIGN KEY ("voided_by_id") REFERENCES "ADMIN"("admin_id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "shortage_resolutions" ADD CONSTRAINT "shortage_resolutions_settlement_id_fkey" FOREIGN KEY ("settlement_id") REFERENCES "waiter_settlements"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "shortage_resolutions" ADD CONSTRAINT "shortage_resolutions_resolved_by_id_fkey" FOREIGN KEY ("resolved_by_id") REFERENCES "ADMIN"("admin_id") ON DELETE RESTRICT ON UPDATE CASCADE;
