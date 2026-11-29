-- @table "departments" 80 80
CREATE TABLE "departments" (
    "id" INTEGER NOT NULL,
    "code" VARCHAR(8) NOT NULL UNIQUE,
    "name" VARCHAR(120) NOT NULL,
    PRIMARY KEY ("id")
);

-- @table "instructors" 80 360
CREATE TABLE "instructors" (
    "id" INTEGER NOT NULL,
    "department_id" INTEGER NOT NULL,
    "first_name" VARCHAR(60) NOT NULL,
    "last_name" VARCHAR(60) NOT NULL,
    "email" VARCHAR(255) NOT NULL UNIQUE,
    PRIMARY KEY ("id")
);

-- @table "courses" 520 80
CREATE TABLE "courses" (
    "id" INTEGER NOT NULL,
    "department_id" INTEGER NOT NULL,
    "code" VARCHAR(12) NOT NULL,
    "title" VARCHAR(200) NOT NULL,
    "credits" NUMERIC(3, 1) NOT NULL,
    "description" TEXT,
    PRIMARY KEY ("id")
);

-- @table "prerequisites" 960 80
CREATE TABLE "prerequisites" (
    "course_id" INTEGER NOT NULL,
    "prerequisite_id" INTEGER NOT NULL,
    PRIMARY KEY ("course_id", "prerequisite_id")
);

-- @table "terms" 960 360
CREATE TABLE "terms" (
    "id" INTEGER NOT NULL,
    "code" VARCHAR(12) NOT NULL UNIQUE,
    "starts_on" DATE NOT NULL,
    "ends_on" DATE NOT NULL,
    PRIMARY KEY ("id")
);

-- @table "sections" 520 420
CREATE TABLE "sections" (
    "id" INTEGER NOT NULL,
    "course_id" INTEGER NOT NULL,
    "term_id" INTEGER NOT NULL,
    "instructor_id" INTEGER,
    "room_id" INTEGER,
    "section_number" SMALLINT NOT NULL,
    "capacity" SMALLINT NOT NULL,
    PRIMARY KEY ("id")
);

-- @table "rooms" 960 640
CREATE TABLE "rooms" (
    "id" INTEGER NOT NULL,
    "building" VARCHAR(60) NOT NULL,
    "number" VARCHAR(10) NOT NULL,
    "capacity" SMALLINT NOT NULL,
    PRIMARY KEY ("id")
);

-- @table "students" 80 720
CREATE TABLE "students" (
    "id" INTEGER NOT NULL,
    "student_number" CHAR(10) NOT NULL UNIQUE,
    "first_name" VARCHAR(60) NOT NULL,
    "last_name" VARCHAR(60) NOT NULL,
    "email" VARCHAR(255) NOT NULL UNIQUE,
    "enrolled_on" DATE NOT NULL DEFAULT CURRENT_DATE,
    PRIMARY KEY ("id")
);

-- @table "enrollments" 520 800
CREATE TABLE "enrollments" (
    "id" INTEGER NOT NULL,
    "section_id" INTEGER NOT NULL,
    "student_id" INTEGER NOT NULL,
    "enrolled_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
    "grade" CHAR(2),
    PRIMARY KEY ("id")
);

ALTER TABLE "instructors"
    ADD CONSTRAINT "fk_instructors_department_id" FOREIGN KEY ("department_id") REFERENCES "departments" ("id");

ALTER TABLE "courses"
    ADD CONSTRAINT "fk_courses_department_id" FOREIGN KEY ("department_id") REFERENCES "departments" ("id");

ALTER TABLE "prerequisites"
    ADD CONSTRAINT "fk_prerequisites_course_id" FOREIGN KEY ("course_id") REFERENCES "courses" ("id");

ALTER TABLE "prerequisites"
    ADD CONSTRAINT "fk_prerequisites_prerequisite_id" FOREIGN KEY ("prerequisite_id") REFERENCES "courses" ("id");

ALTER TABLE "sections"
    ADD CONSTRAINT "fk_sections_course_id" FOREIGN KEY ("course_id") REFERENCES "courses" ("id");

ALTER TABLE "sections"
    ADD CONSTRAINT "fk_sections_term_id" FOREIGN KEY ("term_id") REFERENCES "terms" ("id");

ALTER TABLE "sections"
    ADD CONSTRAINT "fk_sections_instructor_id" FOREIGN KEY ("instructor_id") REFERENCES "instructors" ("id");

ALTER TABLE "sections"
    ADD CONSTRAINT "fk_sections_room_id" FOREIGN KEY ("room_id") REFERENCES "rooms" ("id");

ALTER TABLE "enrollments"
    ADD CONSTRAINT "fk_enrollments_section_id" FOREIGN KEY ("section_id") REFERENCES "sections" ("id");

ALTER TABLE "enrollments"
    ADD CONSTRAINT "fk_enrollments_student_id" FOREIGN KEY ("student_id") REFERENCES "students" ("id");

COMMENT ON TABLE "departments" IS 'Academic units that own courses and employ instructors';
COMMENT ON COLUMN "enrollments"."grade" IS 'Letter grade once the term closes; null while in progress';