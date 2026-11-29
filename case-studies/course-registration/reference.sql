-- Case study 1: course registration.
--
-- The reference schema, written by hand for PostgreSQL before the diagram
-- was drawn, the way a database administrator would write it: table-level
-- constraints, composite keys, checks, defaults, cascades, and the foreign
-- keys of the busiest table added after the fact.

CREATE TABLE departments (
    id   integer PRIMARY KEY,
    code varchar(8) NOT NULL UNIQUE,
    name varchar(120) NOT NULL
);

COMMENT ON TABLE departments IS 'Academic units that own courses and employ instructors';

CREATE TABLE instructors (
    id            integer PRIMARY KEY,
    department_id integer NOT NULL REFERENCES departments (id),
    first_name    varchar(60) NOT NULL,
    last_name     varchar(60) NOT NULL,
    email         varchar(255) NOT NULL UNIQUE
);

CREATE TABLE students (
    id             integer PRIMARY KEY,
    student_number char(10) NOT NULL UNIQUE,
    first_name     varchar(60) NOT NULL,
    last_name      varchar(60) NOT NULL,
    email          varchar(255) NOT NULL UNIQUE,
    enrolled_on    date NOT NULL DEFAULT CURRENT_DATE
);

CREATE TABLE terms (
    id        integer PRIMARY KEY,
    code      varchar(12) NOT NULL UNIQUE,
    starts_on date NOT NULL,
    ends_on   date NOT NULL,
    CHECK (ends_on > starts_on)
);

CREATE TABLE courses (
    id            integer PRIMARY KEY,
    department_id integer NOT NULL REFERENCES departments (id),
    code          varchar(12) NOT NULL,
    title         varchar(200) NOT NULL,
    credits       numeric(3, 1) NOT NULL CHECK (credits > 0),
    description   text,
    UNIQUE (department_id, code)
);

CREATE TABLE prerequisites (
    course_id       integer NOT NULL REFERENCES courses (id),
    prerequisite_id integer NOT NULL REFERENCES courses (id),
    PRIMARY KEY (course_id, prerequisite_id),
    CHECK (course_id <> prerequisite_id)
);

CREATE TABLE rooms (
    id       integer PRIMARY KEY,
    building varchar(60) NOT NULL,
    number   varchar(10) NOT NULL,
    capacity smallint NOT NULL CHECK (capacity > 0),
    UNIQUE (building, number)
);

CREATE TABLE sections (
    id             integer PRIMARY KEY,
    course_id      integer NOT NULL,
    term_id        integer NOT NULL,
    instructor_id  integer,
    room_id        integer,
    section_number smallint NOT NULL,
    capacity       smallint NOT NULL,
    UNIQUE (course_id, term_id, section_number)
);

ALTER TABLE sections ADD CONSTRAINT sections_course_fk FOREIGN KEY (course_id) REFERENCES courses (id);
ALTER TABLE sections ADD CONSTRAINT sections_term_fk FOREIGN KEY (term_id) REFERENCES terms (id);
ALTER TABLE sections ADD CONSTRAINT sections_instructor_fk FOREIGN KEY (instructor_id) REFERENCES instructors (id);
ALTER TABLE sections ADD CONSTRAINT sections_room_fk FOREIGN KEY (room_id) REFERENCES rooms (id);

CREATE TABLE enrollments (
    id          integer PRIMARY KEY,
    section_id  integer NOT NULL REFERENCES sections (id) ON DELETE CASCADE,
    student_id  integer NOT NULL REFERENCES students (id),
    enrolled_at timestamptz NOT NULL DEFAULT now(),
    grade       char(2),
    UNIQUE (section_id, student_id)
);

COMMENT ON COLUMN enrollments.grade IS 'Letter grade once the term closes; null while in progress';
