---
name: TypeORM DATE() returns Date object, not string
description: PostgreSQL DATE() aggregate via TypeORM getRawMany returns a JS Date object, not a string — must convert before using as a Map key
type: feedback
---

When using `DATE(column)` in a TypeORM `createQueryBuilder` with `getRawMany()`, PostgreSQL returns the value as a JS `Date` object (e.g. `2026-05-05T00:00:00.000Z`), not a `'YYYY-MM-DD'` string.

Always normalize with `new Date(r.date).toISOString().split('T')[0]` before using as a Map key or comparing to date strings.

**Why:** Learned from a bug where the Map lookup always missed because `Date` object keys never matched string keys.

**How to apply:** Any time `DATE()` or similar date-truncation SQL functions are used with `getRawMany()` and the result is used for string comparison or as a Map key.
