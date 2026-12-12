// Amer Karim Number Bases - a number read in any base from 2 to 36 and written back in another,
// with exact whole-number arithmetic that never loses a digit (no DOM)
(function (root) {
  'use strict';

  var DIGITS = '0123456789abcdefghijklmnopqrstuvwxyz';

  function checkBase(base, name) {
    var b = Number(base);
    if (!isFinite(b) || Math.floor(b) !== b) throw new Error((name || 'الأساس') + ' لازم يكون رقم صحيح');
    if (b < 2 || b > 36) throw new Error((name || 'الأساس') + ' لازم يكون بين 2 و 36');
    return b;
  }

  function parse(text, base) {
    var b = checkBase(base);
    if (typeof text !== 'string') throw new Error('اكتب الرقم كنص');
    var s = text.trim().toLowerCase();
    if (s === '') throw new Error('مفيش رقم مكتوب');
    var negative = false;
    if (s.charAt(0) === '-') { negative = true; s = s.slice(1); }
    else if (s.charAt(0) === '+') s = s.slice(1);
    if (s === '') throw new Error('إشارة من غير رقم');
    var big = BigInt(0);
    var bb = BigInt(b);
    for (var i = 0; i < s.length; i++) {
      var d = DIGITS.indexOf(s.charAt(i));
      if (d < 0) throw new Error('الحرف "' + s.charAt(i) + '" مش رقم في الأساس ' + b);
      if (d >= b) throw new Error('الرقم "' + s.charAt(i) + '" مش موجود في الأساس ' + b + ' (أكبر رقم فيه ' + DIGITS.charAt(b - 1) + ')');
      big = big * bb + BigInt(d);
    }
    return negative ? -big : big;
  }

  function write(value, base) {
    var b = checkBase(base);
    var v = typeof value === 'bigint' ? value : BigInt(value);
    if (v === BigInt(0)) return '0';
    var negative = v < BigInt(0);
    if (negative) v = -v;
    var bb = BigInt(b);
    var out = '';
    while (v > BigInt(0)) {
      out = DIGITS.charAt(Number(v % bb)) + out;
      v = v / bb;
    }
    return negative ? '-' + out : out;
  }

  function convert(text, fromBase, toBase) {
    var from = checkBase(fromBase, 'الأساس الأول');
    var to = checkBase(toBase, 'الأساس التاني');
    var value = parse(text, from);
    var written = write(value, to);
    return {
      value: written,
      decimal: value.toString(),
      digits: written.replace('-', '').length,
      bits: value === BigInt(0) ? 1 : (-value > value ? -value : value).toString(2).length,
      negative: value < BigInt(0)
    };
  }

  function arithmetic(a, b, base, op) {
    var x = typeof a === 'bigint' ? a : parse(a, base);
    var y = typeof b === 'bigint' ? b : parse(b, base);
    var result;
    if (op === 'add') result = x + y;
    else if (op === 'subtract') result = x - y;
    else if (op === 'multiply') result = x * y;
    else throw new Error('العملية "' + op + '" مش معروفة');
    return write(result, base);
  }

  function add(a, b, base) { return arithmetic(a, b, base, 'add'); }
  function subtract(a, b, base) { return arithmetic(a, b, base, 'subtract'); }
  function multiply(a, b, base) { return arithmetic(a, b, base, 'multiply'); }

  function digitCount(value, base) {
    var b = checkBase(base);
    var v = typeof value === 'bigint' ? value : BigInt(value);
    if (v < BigInt(0)) v = -v;
    if (v === BigInt(0)) return 1;
    var n = 0;
    var bb = BigInt(b);
    while (v > BigInt(0)) { v = v / bb; n++; }
    return n;
  }

  var api = {
    digits: DIGITS,
    checkBase: checkBase,
    parse: parse,
    write: write,
    convert: convert,
    add: add,
    subtract: subtract,
    multiply: multiply,
    digitCount: digitCount
  };

  if (typeof module === 'object' && module.exports) module.exports = api;
  root.NumberBases = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);