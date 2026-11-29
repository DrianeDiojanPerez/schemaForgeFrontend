# Case study 2: e-commerce

Run on 2026-11-16 against the backend at `127.0.0.1:50051` as `a fresh account`.

## The drawn diagram

10 tables, 56 columns, 13 relationships. Diagnostics on validation: SF-DOC-MISSING ×23.

## The generated script on PostgreSQL

`generated.sql`, 147 lines. Generator diagnostics: SF-DOC-MISSING ×23. PostgreSQL: accepted: 10 tables, 13 foreign keys.

The reference script itself on PostgreSQL: accepted: 10 tables, 13 foreign keys.

## Reading the reference

The reader took 10 tables, 56 columns and 13 relationships from `reference.sql` and skipped 2 things.

- `order_items` kept, without a unique constraint across several columns
- `reviews` kept, without a unique constraint across several columns

## The drawn diagram against the reference

Reference is what was expected; drawn is what the canvas produced. Precision is the share of the drawn schema that is in the reference, recall the share of the reference that the drawn schema has. Positions are left out, since the reference has none.

| Category | Reference | Drawn | Matched | Missing | Extra | Changed | Precision | Recall |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| tables | 10 | 10 | 10 | 0 | 0 | 0 | 100% | 100% |
| columns | 56 | 56 | 56 | 0 | 0 | 0 | 100% | 100% |
| keys | 15 | 15 | 15 | 0 | 0 | 0 | 100% | 100% |
| foreign keys | 13 | 13 | 13 | 0 | 0 | 0 | 100% | 100% |
| relationships | 13 | 13 | 13 | 0 | 0 | 0 | 100% | 100% |
| descriptions | 2 | 2 | 2 | 0 | 0 | 0 | 100% | 100% |
| positions | 0 | 0 | 0 | 0 | 0 | 0 | 100% | 100% |

No differences.

## The round trip

The generated script read back and held against the stored diagram, positions included: equal.

| Category | Reference | Drawn | Matched | Missing | Extra | Changed | Precision | Recall |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| tables | 10 | 10 | 10 | 0 | 0 | 0 | 100% | 100% |
| columns | 56 | 56 | 56 | 0 | 0 | 0 | 100% | 100% |
| keys | 15 | 15 | 15 | 0 | 0 | 0 | 100% | 100% |
| foreign keys | 13 | 13 | 13 | 0 | 0 | 0 | 100% | 100% |
| relationships | 13 | 13 | 13 | 0 | 0 | 0 | 100% | 100% |
| descriptions | 2 | 2 | 2 | 0 | 0 | 0 | 100% | 100% |
| positions | 10 | 10 | 10 | 0 | 0 | 0 | 100% | 100% |

No differences.

## Seeded defects

| Defect seeded | Expected code | Detected | Codes reported |
| --- | --- | --- | --- |
| customers loses its primary key | SF-KEY-MISSING | yes | SF-KEY-MISSING, SF-DOC-MISSING |
| order_items.order_id points at a table that is not there | SF-FK-INVALID | yes | SF-FK-INVALID, SF-REL-NO-FK, SF-DOC-MISSING |
| reviews.customer_id becomes varchar while customers.id stays integer | SF-TYPE-MISMATCH | yes | SF-TYPE-MISMATCH, SF-DOC-MISSING |
| products gets a second column named name | SF-DUP-ATTRIBUTE | yes | SF-DUP-ATTRIBUTE, SF-DOC-MISSING |
| a second table named coupons | SF-DUP-ENTITY | yes | SF-DUP-ENTITY, SF-DOC-MISSING |
| products.category_id points at categories.name, which is no key | SF-FK-NOT-A-KEY | yes | SF-FK-NOT-A-KEY, SF-TYPE-MISMATCH, SF-REL-NO-FK, SF-DOC-MISSING |
| a line from coupons to shipments with no foreign key under it | SF-REL-NO-FK | yes | SF-REL-NO-FK, SF-DOC-MISSING |
| coupons loses its name | SF-NAME-EMPTY | no | refused: failed payload validation |
| categories gains a required featured_product_id pointing back at products | SF-DEP-CYCLE | yes | SF-DEP-CYCLE, SF-DOC-MISSING |
| products.name loses its type | SF-ATTR-UNTYPED | no | refused: failed payload validation |
