# Case study 3: online service form

Run on 2026-11-16 against the backend at `127.0.0.1:50051` as `a fresh account`.

## The drawn diagram

12 tables, 64 columns, 11 relationships. Diagnostics on validation: SF-REL-CARDINALITY, SF-DOC-MISSING ×23.

## The generated script on PostgreSQL

`generated.sql`, 156 lines. Generator diagnostics: SF-REL-CARDINALITY, SF-DOC-MISSING ×23. PostgreSQL: accepted: 12 tables, 11 foreign keys.

The reference script itself on PostgreSQL: not run: no reference yet.

## The drawn diagram against the reference

Not run. The study has no `reference.sql` yet.

## The round trip

The generated script read back and held against the stored diagram, positions included: equal.

| Category | Reference | Drawn | Matched | Missing | Extra | Changed | Precision | Recall |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| tables | 12 | 12 | 12 | 0 | 0 | 0 | 100% | 100% |
| columns | 64 | 64 | 64 | 0 | 0 | 0 | 100% | 100% |
| keys | 12 | 12 | 12 | 0 | 0 | 0 | 100% | 100% |
| foreign keys | 11 | 11 | 11 | 0 | 0 | 0 | 100% | 100% |
| relationships | 11 | 11 | 11 | 0 | 0 | 0 | 100% | 100% |
| descriptions | 0 | 0 | 0 | 0 | 0 | 0 | 100% | 100% |
| positions | 12 | 12 | 12 | 0 | 0 | 0 | 100% | 100% |

No differences.

## Seeded defects

| Defect seeded | Expected code | Detected | Codes reported |
| --- | --- | --- | --- |
| organization loses its primary key | SF-KEY-MISSING | yes | SF-KEY-MISSING, SF-REL-CARDINALITY, SF-DOC-MISSING |
| customer_request.status_id points at a table that is not there | SF-FK-INVALID | yes | SF-FK-INVALID, SF-REL-NO-FK, SF-REL-CARDINALITY, SF-DOC-MISSING |
| customer_request.status_id becomes varchar while status.id stays integer | SF-TYPE-MISMATCH | yes | SF-TYPE-MISMATCH, SF-REL-CARDINALITY, SF-DOC-MISSING |
| organization gets a second column named name | SF-DUP-ATTRIBUTE | yes | SF-DUP-ATTRIBUTE, SF-REL-CARDINALITY, SF-DOC-MISSING |
| a second table named status | SF-DUP-ENTITY | yes | SF-DUP-ENTITY, SF-REL-CARDINALITY, SF-DOC-MISSING |
| customer_request.status_id points at status.name, which is no key | SF-FK-NOT-A-KEY | yes | SF-FK-NOT-A-KEY, SF-TYPE-MISMATCH, SF-REL-NO-FK, SF-REL-CARDINALITY, SF-DOC-MISSING |
| a line from request_type to status with no foreign key under it | SF-REL-NO-FK | yes | SF-REL-CARDINALITY, SF-REL-NO-FK, SF-DOC-MISSING |
| status loses its name | SF-NAME-EMPTY | no | refused: failed payload validation |
| user gains a required last_request_id pointing back at customer_request | SF-DEP-CYCLE | yes | SF-REL-CARDINALITY, SF-DEP-CYCLE, SF-DOC-MISSING |
| organization.name loses its type | SF-ATTR-UNTYPED | no | refused: failed payload validation |
