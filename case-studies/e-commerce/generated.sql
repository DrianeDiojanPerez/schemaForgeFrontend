-- @table "categories" 80 80
CREATE TABLE "categories" (
    "id" INTEGER NOT NULL,
    "parent_id" INTEGER,
    "name" VARCHAR(80) NOT NULL,
    "slug" VARCHAR(80) NOT NULL UNIQUE,
    PRIMARY KEY ("id")
);

-- @table "products" 520 80
CREATE TABLE "products" (
    "id" INTEGER NOT NULL,
    "category_id" INTEGER NOT NULL,
    "sku" VARCHAR(32) NOT NULL UNIQUE,
    "name" VARCHAR(200) NOT NULL,
    "description" TEXT,
    "price" NUMERIC(10, 2) NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    PRIMARY KEY ("id")
);

-- @table "reviews" 960 80
CREATE TABLE "reviews" (
    "id" INTEGER NOT NULL,
    "product_id" INTEGER NOT NULL,
    "customer_id" INTEGER NOT NULL,
    "rating" SMALLINT NOT NULL,
    "body" TEXT,
    "written_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
    PRIMARY KEY ("id")
);

-- @table "customers" 80 420
CREATE TABLE "customers" (
    "id" INTEGER NOT NULL,
    "email" VARCHAR(255) NOT NULL UNIQUE,
    "first_name" VARCHAR(60) NOT NULL,
    "last_name" VARCHAR(60) NOT NULL,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
    PRIMARY KEY ("id")
);

-- @table "orders" 520 460
CREATE TABLE "orders" (
    "id" INTEGER NOT NULL,
    "customer_id" INTEGER NOT NULL,
    "shipping_address_id" INTEGER NOT NULL,
    "billing_address_id" INTEGER NOT NULL,
    "coupon_id" INTEGER,
    "status" VARCHAR(20) NOT NULL DEFAULT 'pending',
    "placed_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
    PRIMARY KEY ("id")
);

-- @table "coupons" 960 440
CREATE TABLE "coupons" (
    "id" INTEGER NOT NULL,
    "code" VARCHAR(24) NOT NULL UNIQUE,
    "percent_off" SMALLINT NOT NULL,
    "expires_on" DATE,
    PRIMARY KEY ("id")
);

-- @table "addresses" 80 740
CREATE TABLE "addresses" (
    "id" INTEGER NOT NULL,
    "customer_id" INTEGER NOT NULL,
    "line1" VARCHAR(120) NOT NULL,
    "line2" VARCHAR(120),
    "city" VARCHAR(80) NOT NULL,
    "region" VARCHAR(80) NOT NULL,
    "postal_code" VARCHAR(16) NOT NULL,
    "country" CHAR(2) NOT NULL,
    PRIMARY KEY ("id")
);

-- @table "order_items" 520 840
CREATE TABLE "order_items" (
    "id" INTEGER NOT NULL,
    "order_id" INTEGER NOT NULL,
    "product_id" INTEGER NOT NULL,
    "quantity" INTEGER NOT NULL,
    "unit_price" NUMERIC(10, 2) NOT NULL,
    PRIMARY KEY ("id")
);

-- @table "payments" 960 700
CREATE TABLE "payments" (
    "id" INTEGER NOT NULL,
    "order_id" INTEGER NOT NULL,
    "amount" NUMERIC(10, 2) NOT NULL,
    "method" VARCHAR(20) NOT NULL,
    "paid_at" TIMESTAMPTZ,
    PRIMARY KEY ("id")
);

-- @table "shipments" 960 960
CREATE TABLE "shipments" (
    "id" INTEGER NOT NULL,
    "order_id" INTEGER NOT NULL,
    "carrier" VARCHAR(40) NOT NULL,
    "tracking_number" VARCHAR(64) UNIQUE,
    "shipped_at" TIMESTAMPTZ,
    PRIMARY KEY ("id")
);

ALTER TABLE "categories"
    ADD CONSTRAINT "fk_categories_parent_id" FOREIGN KEY ("parent_id") REFERENCES "categories" ("id");

ALTER TABLE "products"
    ADD CONSTRAINT "fk_products_category_id" FOREIGN KEY ("category_id") REFERENCES "categories" ("id");

ALTER TABLE "reviews"
    ADD CONSTRAINT "fk_reviews_product_id" FOREIGN KEY ("product_id") REFERENCES "products" ("id");

ALTER TABLE "reviews"
    ADD CONSTRAINT "fk_reviews_customer_id" FOREIGN KEY ("customer_id") REFERENCES "customers" ("id");

ALTER TABLE "orders"
    ADD CONSTRAINT "fk_orders_customer_id" FOREIGN KEY ("customer_id") REFERENCES "customers" ("id");

ALTER TABLE "orders"
    ADD CONSTRAINT "fk_orders_shipping_address_id" FOREIGN KEY ("shipping_address_id") REFERENCES "addresses" ("id");

ALTER TABLE "orders"
    ADD CONSTRAINT "fk_orders_billing_address_id" FOREIGN KEY ("billing_address_id") REFERENCES "addresses" ("id");

ALTER TABLE "orders"
    ADD CONSTRAINT "fk_orders_coupon_id" FOREIGN KEY ("coupon_id") REFERENCES "coupons" ("id");

ALTER TABLE "addresses"
    ADD CONSTRAINT "fk_addresses_customer_id" FOREIGN KEY ("customer_id") REFERENCES "customers" ("id");

ALTER TABLE "order_items"
    ADD CONSTRAINT "fk_order_items_order_id" FOREIGN KEY ("order_id") REFERENCES "orders" ("id");

ALTER TABLE "order_items"
    ADD CONSTRAINT "fk_order_items_product_id" FOREIGN KEY ("product_id") REFERENCES "products" ("id");

ALTER TABLE "payments"
    ADD CONSTRAINT "fk_payments_order_id" FOREIGN KEY ("order_id") REFERENCES "orders" ("id");

ALTER TABLE "shipments"
    ADD CONSTRAINT "fk_shipments_order_id" FOREIGN KEY ("order_id") REFERENCES "orders" ("id");

COMMENT ON TABLE "categories" IS 'A tree: a category without a parent is a top-level department';
COMMENT ON COLUMN "order_items"."unit_price" IS 'The price when the order was placed, not the current product price';