# Case study 1: course registration

Run on 2026-11-16 against the backend at `127.0.0.1:50051` as `a fresh account`.

## The drawn diagram

9 tables, 42 columns, 10 relationships. Diagnostics on validation: SF-DOC-MISSING ×19.

## The generated script on PostgreSQL

`generated.sql`, 119 lines. Generator diagnostics: SF-DOC-MISSING ×19. PostgreSQL: accepted: 9 tables, 10 foreign keys.

The reference script itself on PostgreSQL: accepted: 9 tables, 10 foreign keys.

## Reading the reference

The reader took 9 tables, 42 columns and 10 relationships from `reference.sql` and skipped 6 things.

- `terms` kept, without a check constraint
- `courses` kept, without a unique constraint across several columns
- `prerequisites` kept, without a check constraint
- `rooms` kept, without a unique constraint across several columns
- `sections` kept, without a unique constraint across several columns
- `enrollments` kept, without a unique constraint across several columns

## The drawn diagram against the reference

Reference is what was expected; drawn is what the canvas produced. Precision is the share of the drawn schema that is in the reference, recall the share of the reference that the drawn schema has. Positions are left out, since the reference has none.

| Category | Reference | Drawn | Matched | Missing | Extra | Changed | Precision | Recall |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| tables | 9 | 9 | 9 | 0 | 0 | 0 | 100% | 100% |
| columns | 42 | 42 | 42 | 0 | 0 | 0 | 100% | 100% |
| keys | 15 | 15 | 15 | 0 | 0 | 0 | 100% | 100% |
| foreign keys | 10 | 10 | 10 | 0 | 0 | 0 | 100% | 100% |
| relationships | 10 | 10 | 10 | 0 | 0 | 0 | 100% | 100% |
| descriptions | 2 | 2 | 2 | 0 | 0 | 0 | 100% | 100% |
| positions | 0 | 0 | 0 | 0 | 0 | 0 | 100% | 100% |

No differences.

## The round trip

The generated script read back and held against the stored diagram, positions included: equal.

| Category | Reference | Drawn | Matched | Missing | Extra | Changed | Precision | Recall |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| tables | 9 | 9 | 9 | 0 | 0 | 0 | 100% | 100% |
| columns | 42 | 42 | 42 | 0 | 0 | 0 | 100% | 100% |
| keys | 15 | 15 | 15 | 0 | 0 | 0 | 100% | 100% |
| foreign keys | 10 | 10 | 10 | 0 | 0 | 0 | 100% | 100% |
| relationships | 10 | 10 | 10 | 0 | 0 | 0 | 100% | 100% |
| descriptions | 2 | 2 | 2 | 0 | 0 | 0 | 100% | 100% |
| positions | 9 | 9 | 9 | 0 | 0 | 0 | 100% | 100% |

No differences.

## Seeded defects

| Defect seeded | Expected code | Detected | Codes reported |
| --- | --- | --- | --- |
| students loses its primary key | SF-KEY-MISSING | yes | SF-KEY-MISSING, SF-DOC-MISSING |
| sections.course_id points at a table that is not there | SF-FK-INVALID | yes | SF-FK-INVALID, SF-REL-NO-FK, SF-DOC-MISSING |
| enrollments.student_id becomes varchar while students.id stays integer | SF-TYPE-MISMATCH | yes | SF-TYPE-MISMATCH, SF-DOC-MISSING |
| courses gets a second column named title | SF-DUP-ATTRIBUTE | yes | SF-DUP-ATTRIBUTE, SF-DOC-MISSING |
| a second table named rooms | SF-DUP-ENTITY | yes | SF-DUP-ENTITY, SF-DOC-MISSING |
| instructors.department_id points at departments.name, which is no key | SF-FK-NOT-A-KEY | yes | SF-FK-NOT-A-KEY, SF-TYPE-MISMATCH, SF-REL-NO-FK, SF-DOC-MISSING |
| a line from rooms to terms with no foreign key under it | SF-REL-NO-FK | yes | SF-REL-NO-FK, SF-DOC-MISSING |
| terms loses its name | SF-NAME-EMPTY | no | refused: failed payload validation |
| departments gains a required head_id pointing back at instructors | SF-DEP-CYCLE | yes | SF-DEP-CYCLE, SF-DOC-MISSING |
| courses.title loses its type | SF-ATTR-UNTYPED | no | refused: failed payload validation |
