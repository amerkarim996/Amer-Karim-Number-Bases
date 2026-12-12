# Amer Karim — Number Bases

The number-bases part of the computing and maths course as a working page: a number read in any base from 2
to 36 and written back in another, the same number shown in every base that matters at once, whole-number
arithmetic done in the base you are working in, and the digits a number needs.

Live page: <https://amerkarim996.github.io/Amer-Karim-Number-Bases/>

Every number on the page comes from `lib.js`, the same file the test suite runs, so the page and the tests
cannot drift apart.

## What it does

- **Conversion both ways** between any two bases from 2 to 36, with the decimal value, the digits in the
  result and the bits shown next to it. `255` is `ff`, `11111111` and `377` at the same time.
- **The same number in bases 2, 8, 10, 16 and 36** in one table, each with its digit count, which is the
  quickest way to see why hexadecimal groups binary in fours.
- **Addition, subtraction and multiplication in the working base**: `1011 + 1101` in binary is `11000`,
  `ff + 1` in hexadecimal is `100`, `777 + 1` in octal is `1000`, and a result below zero keeps its sign.
- **Digit and bit counts** for a number in any base.
- **Exact arithmetic**: every value is held as a whole number with no float in the path, so 2⁷⁰ keeps all 71
  bits instead of rounding at the sixteenth digit. A test round-trips every base from 2 to 36 and a number
  past the float limit through all of them.
- Refusals: a digit that the base does not have (`2` in base 2, `9` in base 8), a base outside 2 to 36, a
  fractional base, an empty box, a sign with no digits after it, and a character that is not a digit at all.

## Worked cases

- `255` from base 10: `11111111` in binary, `377` in octal, `ff` in hexadecimal, 8 digits and 8 bits.
- `ff` from base 16 in base 2: `11111111`.
- `zz` in base 36 is 1295 in base 10, which is the largest two-digit number that base allows.

## What it does not do

Whole numbers only: no fractions, no negative bases, no base above 36, and no bitwise operations. Letters
above 9 are lower case in the output, and either case is accepted on input.

## Why the numbers can be trusted

`lib.js` holds the maths and is loaded by both the page and the suite. The suite checks the four-way
conversion of 255, the sign through a round trip, the letters of the higher bases, a 2⁷⁰ value through
binary, hexadecimal and back with its 71 bits, the arithmetic in bases 2, 8 and 16, the digit counts, a
round trip across every base from 2 to 36, every refusal, and that the file defines its global in a bare
context with no module.

```
npm test
```

## Files

- `lib.js` — the maths, no DOM, works in the page and in Node.
- `index.html` — the page, four sections, Arabic labels, digits isolated left to right.
- `test/bases.test.mjs` — the suite.
- `.github/workflows/ci.yml` — runs the suite on Node 18, 20 and 22 and checks the page still loads `lib.js`.

MIT licensed.