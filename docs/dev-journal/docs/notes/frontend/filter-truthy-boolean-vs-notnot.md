---
title: Filtering Falsy Values — `Boolean(x)` vs `!!x`
sidebar_label: Boolean(x) vs !!x
slug: /frontend/filter-truthy-boolean-vs-notnot
description: What .filter(Boolean) and .filter((x) => !!x) actually do, when they differ, and which to reach for.
---

Both of these keep only **truthy** items in an array:

```ts
items.filter((filter) => !!filter)
items.filter((filter) => Boolean(filter))
```

They are **functionally equivalent**. Both remove the falsy values:
`false`, `0`, `-0`, `0n`, `""`, `null`, `undefined`, `NaN`.

```ts
const items = [0, 1, "", "hello", null, undefined, NaN, false, [], {}];

items.filter((x) => !!x);
// → [1, "hello", [], {}]
items.filter((x) => Boolean(x));
// → [1, "hello", [], {}]   (identical)
```

> ⚠️ Note: empty array `[]` and empty object `{}` are **truthy**, so both are kept.

## The real difference

`!!x` and `Boolean(x)` do the same coercion. The difference is only stylistic /
operator vs. function:

| Aspect | `!!x` | `Boolean(x)` |
| --- | --- | --- |
| What it is | Two `!` (NOT) operators | Built-in `Boolean` constructor (as a function) |
| Readable to juniors | Less obvious | More explicit / self-documenting |
| Callable by reference | No (it's an operator) | Yes — `items.filter(Boolean)` |
| Behavior | Identical | Identical |

Because `Boolean` is a function, the cleanest form drops the arrow entirely:

```ts
items.filter(Boolean); // same as .filter((x) => Boolean(x))
```

This works because `Array.prototype.filter` calls its callback with
`(element, index, array)` and `Boolean` only ever uses the first argument.
So `Boolean(0)` (falsy element) and `Boolean(2)` (truthy element) behave as
expected — the extra `index`/`array` args are ignored.

## TypeScript narrowing caveat

Plain `.filter(Boolean)` returns the same element type — it does **not** narrow
away `null`/`undefined`/`""` for the type checker:

```ts
const xs: (string | null)[] = ["a", null, "b"];
const ys = xs.filter(Boolean); // typed as (string | null)[]
```

If you want the result typed as non-nullable, use a **type predicate** (which
also narrows the type):

```ts
const ys = xs.filter((x): x is string => Boolean(x)); // string[]
```

Or in TS 5.5+, `xs.filter((x) => x != null)` narrows automatically without a
predicate.

## Which to use

- Prefer **`items.filter(Boolean)`** — concise, readable, no arrow needed.
- Use a **type predicate** (`(x): x is T => ...`) when you need the returned
  array typed without `null`/`undefined`.
- `!!x` is fine inside an inline arrow but offers no advantage over `Boolean(x)`.

## TL;DR

`!!x` and `Boolean(x)` are interchangeable for truthy filtering. Write
`items.filter(Boolean)` for the tidiest form, and reach for a type predicate
when TypeScript narrowing matters.
