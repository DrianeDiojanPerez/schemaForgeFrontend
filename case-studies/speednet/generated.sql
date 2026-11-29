-- @table "customer_request" 826 525
CREATE TABLE "customer_request" (
    "id" INTEGER NOT NULL,
    "request_type_id" INTEGER,
    "customer_type" INTEGER,
    "cust_ref_id" INTEGER,
    "order_id" INTEGER,
    "data" JSON,
    "status_id" INTEGER,
    "self_name" BOOLEAN,
    "warehouse_id" INTEGER NOT NULL,
    "created_by" INTEGER NOT NULL,
    "created_on" TIMESTAMP,
    PRIMARY KEY ("id")
);

-- @table "customer_type" 1103 432
CREATE TABLE "customer_type" (
    "id" INTEGER NOT NULL,
    "name" TEXT,
    PRIMARY KEY ("id")
);

-- @table "dedint_workorder" 1102 656
CREATE TABLE "dedint_workorder" (
    "ordernum" INTEGER NOT NULL,
    "action" TEXT,
    "......" TEXT,
    PRIMARY KEY ("ordernum")
);

-- @table "status" 1102 802
CREATE TABLE "status" (
    "id" INTEGER NOT NULL,
    "name" TEXT,
    PRIMARY KEY ("id")
);

-- @table "organization" 1308 519
CREATE TABLE "organization" (
    "id" INTEGER NOT NULL,
    "name" VARCHAR,
    "registration_certificate" VARCHAR,
    "tin_number" VARCHAR,
    "contact_number" VARCHAR,
    "alt_contact_number" VARCHAR,
    "email" VARCHAR,
    "alt_email" VARCHAR,
    "contact_name" VARCHAR,
    "alt_contact_name" VARCHAR,
    PRIMARY KEY ("id")
);

-- @table "branch" 1334 805
CREATE TABLE "branch" (
    "id" INTEGER NOT NULL,
    "organization_id" INTEGER,
    "contact_name" VARCHAR,
    "contact_number" VARCHAR,
    "email" VARCHAR,
    "address" VARCHAR,
    "ctv" INTEGER,
    PRIMARY KEY ("id")
);

-- @table "user" 846 849
CREATE TABLE "user" (
    "id" INTEGER NOT NULL,
    "name" TEXT,
    "...." TEXT,
    PRIMARY KEY ("id")
);

-- @table "fw_city_town_village" 846 983
CREATE TABLE "fw_city_town_village" (
    "district_id" INTEGER NOT NULL,
    "name" TEXT,
    "...." TEXT,
    PRIMARY KEY ("district_id")
);

-- @table "identification_type" 548 1114
CREATE TABLE "identification_type" (
    "id" INTEGER NOT NULL,
    "name" TEXT,
    PRIMARY KEY ("id")
);

-- @table "person" 418 665
CREATE TABLE "person" (
    "id" UUID NOT NULL,
    "cust_id" VARCHAR NOT NULL,
    "first_name" VARCHAR,
    "middle_name" VARCHAR NOT NULL,
    "last_name" VARCHAR,
    "gender" VARCHAR,
    "dob" DATE,
    "contact_number" VARCHAR,
    "email" VARCHAR,
    "address" VARCHAR,
    "ctv" INTEGER,
    "id_value" VARCHAR,
    "id_type" INTEGER,
    "proof_address" VARCHAR,
    "id_card" VARCHAR,
    "signature" VARCHAR,
    PRIMARY KEY ("id")
);

-- @table "customers" 346 528
CREATE TABLE "customers" (
    "ordernum" VARCHAR NOT NULL,
    "action" TEXT,
    "...." TEXT,
    PRIMARY KEY ("ordernum")
);

-- @table "request_type" 564 434
CREATE TABLE "request_type" (
    "id" INTEGER NOT NULL,
    "name" TEXT,
    PRIMARY KEY ("id")
);

ALTER TABLE "customer_request"
    ADD CONSTRAINT "fk_customer_request_request_type_id" FOREIGN KEY ("request_type_id") REFERENCES "request_type" ("id");

ALTER TABLE "customer_request"
    ADD CONSTRAINT "fk_customer_request_customer_type" FOREIGN KEY ("customer_type") REFERENCES "customer_type" ("id");

ALTER TABLE "customer_request"
    ADD CONSTRAINT "fk_customer_request_cust_ref_id" FOREIGN KEY ("cust_ref_id") REFERENCES "organization" ("id");

ALTER TABLE "customer_request"
    ADD CONSTRAINT "fk_customer_request_order_id" FOREIGN KEY ("order_id") REFERENCES "dedint_workorder" ("ordernum");

ALTER TABLE "customer_request"
    ADD CONSTRAINT "fk_customer_request_status_id" FOREIGN KEY ("status_id") REFERENCES "status" ("id");

ALTER TABLE "customer_request"
    ADD CONSTRAINT "fk_customer_request_created_by" FOREIGN KEY ("created_by") REFERENCES "user" ("id");

ALTER TABLE "branch"
    ADD CONSTRAINT "fk_branch_id" FOREIGN KEY ("id") REFERENCES "organization" ("id");

ALTER TABLE "branch"
    ADD CONSTRAINT "fk_branch_ctv" FOREIGN KEY ("ctv") REFERENCES "fw_city_town_village" ("district_id");

ALTER TABLE "person"
    ADD CONSTRAINT "fk_person_cust_id" FOREIGN KEY ("cust_id") REFERENCES "customers" ("ordernum");

ALTER TABLE "person"
    ADD CONSTRAINT "fk_person_ctv" FOREIGN KEY ("ctv") REFERENCES "fw_city_town_village" ("district_id");

ALTER TABLE "person"
    ADD CONSTRAINT "fk_person_id_type" FOREIGN KEY ("id_type") REFERENCES "identification_type" ("id");