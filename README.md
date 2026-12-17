<!-- ak-author -->
<p align="center">
  <a href="https://eng-amer-karim.vercel.app"><img src="author.png" width="88" height="88" alt="Eng. Amer Karim"></a><br>
  <a href="https://eng-amer-karim.vercel.app"><b>Eng. Amer Karim</b> — Senior 2027 · One Day or One Day</a>
</p>

---

# Amer Karim - Complex Numbers

Complex arithmetic, modulus, argument, polar form, powers by de Moivre and all n-th roots, for the
Thanawiya algebra course.

Built by **Amer Karim**.

- Live page: https://amerkarim114-hab.github.io/Amer-Karim-Complex-Numbers/
- Source: https://github.com/amerkarim114-hab/Amer-Karim-Complex-Numbers

## The files

| File | What it does |
| --- | --- |
| `index.html`, `style.css` | the page: the same four panels, the same words, the same ids |
| `lib.js` | the rules in JavaScript, including the hand written parser for 3+4i; the page and the tests use this file |
| `app.mjs` | reads the fields, calls `lib.js`, writes the table |
| `cli.mjs` | the same rules as a command line, one command per line |
| `logic.py`, `logic.cpp`, `Logic.java` | the same rules in Python, C++ and Java |
| `cases.json` | 27 fixtures, each storing the whole expected output line |
| `verify.py` | runs the fixtures through all four languages and compares the text |
| `logic.test.mjs`, `test/complex.test.mjs` | the worked examples, asserted with node |

## Running it

```
node --test          # the worked examples
python3 verify.py    # the same fixtures in JavaScript, Python, C++ and Java
node cli.mjs "mul 3+4i 1-2i"
```

The command line takes one command per line on stdin:

```
add z1 z2     sub z1 z2     mul z1 z2     div z1 z2     conj z
mod z         arg z         polar r deg   pow z n       roots z n      ipow n
```

## Two decisions that keep the four languages identical

- **The parser is a hand written scan**, never `eval`: it splits the text into signed terms, reads a
  trailing `i` as the imaginary part, accepts `j` as `i` and a typographic minus, and returns nothing
  when the text is not a number it understands.
- **One number writer, `numStr`**, prints every value: whole numbers plain, otherwise four decimals
  rounded half away from zero with trailing zeros trimmed. Language formatters disagree on halves and
  on exponents, so the rule is written out instead of borrowed. Quadrature-free by design, the
  modulus is `sqrt(re*re + im*im)` rather than `hypot` so every language runs the same operations.

## Worked examples the tests assert

- **3+4i plus 1-2i** = **4 + 2i**, and **3+4i times 1-2i** = **11 - 2i**.
- **mod 3+4i** = 5, **arg 3+4i** = 53.130102 degrees.
- **pow 3+4i 2** = **-7 + 24i**; **roots 1 4** = **1; i; -1; -i**.
- **roots 8 3** = **2; -1 + 1.7321i; -1 - 1.7321i**.
