# Amer Karim - Complex Numbers

The Thanawiya complex numbers chapter as a working page: parsing what a student actually types,
addition, subtraction, multiplication, division, conjugate, modulus and argument, polar form, powers by
de Moivre and every n-th root. Every number on the page comes from `lib.js`, the file the test suite
runs.

Built by **Amer Karim**.

- Live page: https://amerkarim114-hab.github.io/Amer-Karim-Complex-Numbers/
- Source: https://github.com/amerkarim114-hab/Amer-Karim-Complex-Numbers

## What it accepts

`3+4i`, `3 - 4i`, `-i`, `2i`, `5`, `i`, `1.5e2+0.5i`, a typographic minus (−3−4i), and `j` as a
synonym for `i`. Anything it cannot read comes back as null and the page says so, rather than guessing.

## Worked examples the tests assert

- **(3 + 4i) + (1 − 2i) = 4 + 2i**, difference 2 + 6i, product **11 − 2i**.
- **(3 + 4i) / (1 − 2i) = −1 + 2i**, and multiplying the quotient back by the divisor returns 3 + 4i.
- **Conjugate:** z times its conjugate is |z|², which for 3 + 4i is 25.
- **Modulus and argument:** |3 + 4i| = 5, arg = **53.13°**; −1 has argument 180°; zero has none.
- **De Moivre:** (1 + i)² = **2i**, (1 + i)⁸ = **16**, i⁴ = 1, i⁻¹ = −i.
- **Roots:** the cube roots of 8 are **2** and the two complex roots, and every n-th root raised back
  to n returns the original number for n = 2, 3, 4, 5 and 8.
- **Formatting:** 3 + 4i prints as "3 + 4i", 3 − 4i as "3 − 4i", i as "i", −i as "−i", 5 as "5".

## What the tests also check

- The powers of i cycle with period four, including negative exponents.
- 200 seeded pairs where addition and multiplication commute, |ab| = |a||b|, and division undoes
  multiplication.
- Refusals: division by zero, an empty or unreadable string, two real parts or two imaginary parts in
  one expression, a fractional power, 0 raised to a negative power, and a root count that is not a
  whole number.

This repo needed no bug fix in the library: the suite passed against the shipped code once one of my
own expected quotients was replaced by the actual one.

## Tests

```bash
npm test          # node --test, 11 groups
```

## Layout

```
index.html   the page: the expression boxes, polar form, powers and roots
lib.js       the library (browser global CplxLib, or require in Node)
test/        node:test suite against lib.js
```

## Limits

- Whole-number powers only; no fractional or complex exponents.
- Roots are limited to n up to 1000 so a mistyped exponent cannot lock the page.
- Results are cleaned at 1e-12, so a value that should be exactly zero prints as zero.

## License

MIT, Copyright (c) 2026 Amer Karim. See [LICENSE](LICENSE).
