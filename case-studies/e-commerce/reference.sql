-- Case study 2: e-commerce.
--
-- The reference schema, written by hand for PostgreSQL before the diagram
-- was drawn. What this one adds over the first: a category tree that points
-- at itself, two foreign keys from one table to the same other table, and
-- a chain five tables long from a customer down to a category.

CREATE TABLE categories (
    id        integer PRIMARY KEY,
    parent_id integer REFERENCES categories (id),
    name      varchar(80) NOT NULL,
    slug      varchar(80) NOT NULL UNIQUE
);

COMMENT ON TABLE categories IS 'A tree: a category without a parent is a top-level department';

CREATE TABLE products (
    id          integer PRIMARY KEY,
    category_id integer NOT NULL REFERENCES categories (id),
    sku         varchar(32) NOT NULL UNIQUE,
    name        varchar(200) NOT NULL,
    description text,
    price       numeric(10, 2) NOT NULL CHECK (price >= 0),
    active      boolean NOT NULL DEFAULT true
);

CREATE TABLE customers (
    id         integer PRIMARY KEY,
    email      varchar(255) NOT NULL UNIQUE,
    first_name varchar(60) NOT NULL,
    last_name  varchar(60) NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE addresses (
    id          integer PRIMARY KEY,
    customer_id integer NOT NULL REFERENCES customers (id) ON DELETE CASCADE,
    line1       varchar(120) NOT NULL,
    line2       varchar(120),
    city        varchar(80) NOT NULL,
    region      varchar(80) NOT NULL,
    postal_code varchar(16) NOT NULL,
    country     char(2) NOT NULL
);

CREATE TABLE coupons (
    id          integer PRIMARY KEY,
    code        varchar(24) NOT NULL UNIQUE,
    percent_off smallint NOT NULL CHECK (percent_off BETWEEN 1 AND 100),
    expires_on  date
);

CREATE TABLE orders (
    id                  integer PRIMARY KEY,
    customer_id         integer NOT NULL,
    shipping_address_id integer NOT NULL,
    billing_address_id  integer NOT NULL,
    coupon_id           integer,
    status              varchar(20) NOT NULL DEFAULT 'pending',
    placed_at           timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE orders ADD CONSTRAINT orders_customer_fk FOREIGN KEY (customer_id) REFERENCES customers (id);
ALTER TABLE orders ADD CONSTRAINT orders_shipping_address_fk FOREIGN KEY (shipping_address_id) REFERENCES addresses (id);
ALTER TABLE orders ADD CONSTRAINT orders_billing_address_fk FOREIGN KEY (billing_address_id) REFERENCES addresses (id);
ALTER TABLE orders ADD CONSTRAINT orders_coupon_fk FOREIGN KEY (coupon_id) REFERENCES coupons (id);

CREATE TABLE order_items (
    id         integer PRIMARY KEY,
    order_id   integer NOT NULL REFERENCES orders (id) ON DELETE CASCADE,
    product_id integer NOT NULL REFERENCES products (id),
    quantity   integer NOT NULL CHECK (quantity > 0),
    unit_price numeric(10, 2) NOT NULL,
    UNIQUE (order_id, product_id)
);

COMMENT ON COLUMN order_items.unit_price IS 'The price when the order was placed, not the current product price';

CREATE TABLE payments (
    id       integer PRIMARY KEY,
    order_id integer NOT NULL REFERENCES orders (id),
    amount   numeric(10, 2) NOT NULL CHECK (amount > 0),
    method   varchar(20) NOT NULL,
    paid_at  timestamptz
);

CREATE TABLE shipments (
    id              integer PRIMARY KEY,
    order_id        integer NOT NULL REFERENCES orders (id),
    carrier         varchar(40) NOT NULL,
    tracking_number varchar(64) UNIQUE,
    shipped_at      timestamptz
);

CREATE TABLE reviews (
    id          integer PRIMARY KEY,
    product_id  integer NOT NULL REFERENCES products (id) ON DELETE CASCADE,
    customer_id integer NOT NULL REFERENCES customers (id),
    rating      smallint NOT NULL CHECK (rating BETWEEN 1 AND 5),
    body        text,
    written_at  timestamptz NOT NULL DEFAULT now(),
    UNIQUE (product_id, customer_id)
);
