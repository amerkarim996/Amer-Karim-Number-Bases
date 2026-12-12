import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import vm from "node:vm";
import { readFileSync } from "node:fs";

const require = createRequire(import.meta.url);
const B = require("../lib.js");

test("255 is ff, 11111111 and 377 at the same time", () => {
  assert.equal(B.convert("255", 10, 16).value, "ff");
  assert.equal(B.convert("255", 10, 2).value, "11111111");
  assert.equal(B.convert("255", 10, 8).value, "377");
  assert.equal(B.convert("ff", 16, 10).value, "255");
  assert.equal(B.convert("11111111", 2, 10).decimal, "255");
  assert.equal(B.convert("ff", 16, 2).value, "11111111");
});

test("zero, negatives and the sign survive a round trip", () => {
  assert.equal(B.convert("0", 10, 16).value, "0");
  assert.equal(B.convert("-255", 10, 16).value, "-ff");
  assert.equal(B.convert("-ff", 16, 10).decimal, "-255");
  assert.equal(B.convert("-ff", 16, 10).negative, true);
  assert.equal(B.convert("+1010", 2, 10).decimal, "10");
});

test("letters carry the bases above ten", () => {
  assert.equal(B.convert("zz", 36, 10).decimal, "1295");
  assert.equal(B.convert("1295", 10, 36).value, "zz");
  assert.equal(B.convert("1a", 16, 10).decimal, "26");
});

test("whole numbers past the float limit keep every digit", () => {
  const big = (BigInt(2) ** BigInt(70)).toString();
  assert.equal(B.convert(big, 10, 2).value, "1" + "0".repeat(70));
  assert.equal(B.convert("1" + "0".repeat(70), 2, 10).decimal, big);
  assert.equal(B.convert(big, 10, 16).value, "4" + "0".repeat(17));
  assert.equal(B.convert(big, 10, 2).bits, 71);
});

test("arithmetic in the base you are working in", () => {
  assert.equal(B.add("1011", "1101", 2), "11000");
  assert.equal(B.add("ff", "1", 16), "100");
  assert.equal(B.subtract("1000", "1", 2), "111");
  assert.equal(B.multiply("111", "101", 2), "100011");
  assert.equal(B.multiply("ff", "ff", 16), "fe01");
  assert.equal(B.add("777", "1", 8), "1000");
  assert.equal(B.subtract("10", "11", 2), "-1");
});

test("counting the digits a number needs", () => {
  assert.equal(B.digitCount(BigInt(255), 2), 8);
  assert.equal(B.digitCount(BigInt(255), 16), 2);
  assert.equal(B.digitCount(BigInt(0), 10), 1);
  assert.equal(B.convert("255", 10, 16).digits, 2);
  assert.equal(B.convert("255", 10, 2).digits, 8);
});

test("every base agrees on the same number", () => {
  const value = BigInt(123456789);
  const text = value.toString();
  for (let base = 2; base <= 36; base++) {
    const written = B.write(value, base);
    assert.equal(B.parse(written, base), value, `base ${base} round trip`);
    assert.equal(B.convert(text, 10, base).value, written);
    assert.equal(B.convert(written, base, 10).decimal, text);
  }
});

test("what it refuses", () => {
  assert.throws(() => B.parse("102", 2), /مش موجود في الأساس 2/);
  assert.throws(() => B.parse("2", 2), /مش موجود في الأساس 2/);
  assert.throws(() => B.parse("9", 8), /أكبر رقم فيه 7/);
  assert.throws(() => B.checkBase(1), /بين 2 و 36/);
  assert.throws(() => B.checkBase(37), /بين 2 و 36/);
  assert.throws(() => B.checkBase(2.5), /رقم صحيح/);
  assert.throws(() => B.parse("", 10), /مفيش رقم مكتوب/);
  assert.throws(() => B.parse("-", 10), /إشارة من غير رقم/);
  assert.throws(() => B.parse("1$1", 10), /مش رقم في الأساس/);
});

test("the file defines the global for a bare page with no module", () => {
  const code = readFileSync(new URL("../lib.js", import.meta.url), "utf8");
  const box = { BigInt: BigInt, Number: Number, String: String, isFinite: isFinite };
  box.globalThis = box;
  vm.createContext(box);
  vm.runInContext(code, box);
  assert.equal(typeof box.NumberBases.convert, "function");
  assert.equal(box.NumberBases.convert("255", 10, 16).value, "ff");
  assert.equal(box.NumberBases.add("1011", "1101", 2), "11000");
});