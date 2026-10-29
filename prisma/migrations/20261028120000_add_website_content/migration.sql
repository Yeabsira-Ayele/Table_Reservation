-- Website content management: menu, restaurant profile, chefs, testimonials.
-- Purely additive: creates new tables only. Existing tables (including
-- "OPENING_HOURS") are not touched.

-- CreateTable
CREATE TABLE "FOOD_CATEGORIES" (
    "category_id" SERIAL NOT NULL,
    "name" VARCHAR(50) NOT NULL,

    CONSTRAINT "FOOD_CATEGORIES_pkey" PRIMARY KEY ("category_id")
);

-- CreateTable
CREATE TABLE "FOOD_ITEMS" (
    "food_id" SERIAL NOT NULL,
    "category_id" INTEGER NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "description" TEXT,
    "photo_url" VARCHAR(500),
    "price" DECIMAL(10,2) NOT NULL,
    "is_available" BOOLEAN NOT NULL DEFAULT true,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "FOOD_ITEMS_pkey" PRIMARY KEY ("food_id")
);

-- CreateTable
CREATE TABLE "RESTAURANT_PROFILE" (
    "id" INTEGER NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "description" TEXT,
    "logo_url" VARCHAR(500),
    "photo_url" VARCHAR(500),
    "address" VARCHAR(255),
    "phone" VARCHAR(30),
    "email" VARCHAR(100),
    "latitude" DOUBLE PRECISION,
    "longitude" DOUBLE PRECISION,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "RESTAURANT_PROFILE_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CHEFS" (
    "chef_id" SERIAL NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "title" VARCHAR(100),
    "photo_url" VARCHAR(500),
    "description" TEXT,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "CHEFS_pkey" PRIMARY KEY ("chef_id")
);

-- CreateTable
CREATE TABLE "TESTIMONIALS" (
    "testimonial_id" SERIAL NOT NULL,
    "customer_name" VARCHAR(100) NOT NULL,
    "description" TEXT NOT NULL,
    "photo_url" VARCHAR(500),
    "is_published" BOOLEAN NOT NULL DEFAULT false,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "TESTIMONIALS_pkey" PRIMARY KEY ("testimonial_id")
);

-- CreateIndex
CREATE UNIQUE INDEX "FOOD_CATEGORIES_name_key" ON "FOOD_CATEGORIES"("name");

-- CreateIndex
CREATE INDEX "FOOD_ITEMS_category_id_idx" ON "FOOD_ITEMS"("category_id");

-- CreateIndex
CREATE INDEX "FOOD_ITEMS_is_available_sort_order_idx" ON "FOOD_ITEMS"("is_available", "sort_order");

-- CreateIndex
CREATE INDEX "CHEFS_is_active_sort_order_idx" ON "CHEFS"("is_active", "sort_order");

-- CreateIndex
CREATE INDEX "TESTIMONIALS_is_published_sort_order_idx" ON "TESTIMONIALS"("is_published", "sort_order");

-- AddForeignKey
ALTER TABLE "FOOD_ITEMS" ADD CONSTRAINT "FOOD_ITEMS_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "FOOD_CATEGORIES"("category_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- The restaurant profile is a single row: only id = 1 is allowed.
ALTER TABLE "RESTAURANT_PROFILE" ADD CONSTRAINT "RESTAURANT_PROFILE_single_row" CHECK ("id" = 1);
