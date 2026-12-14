import test from "node:test";
import assert from "node:assert/strict";
import { balanceSchedule, calculateEmi, validate } from "./emi.js";

test("calculates EMI for a standard loan", () => {
  const result = calculateEmi(1000000, 10, 120);
  assert.ok(Math.abs(result.emi - 13215.07) < 0.01);
  assert.ok(Math.abs(result.totalInterest - 585808.4) < 1);
});

test("total payment equals amount plus interest", () => {
  const result = calculateEmi(500000, 8.5, 60);
  assert.ok(Math.abs(result.totalPayment - 500000 - result.totalInterest) < 0.001);
});

test("accepts valid input", () => {
  assert.deepEqual(validate({ amount: 500000, rate: 9, tenure: 36 }), {});
});

test("rejects empty and out of range input", () => {
  const errors = validate({ amount: "", rate: 0, tenure: 400 });
  assert.ok(errors.amount && errors.rate && errors.tenure);
});

test("rejects fractional tenure", () => {
  assert.ok(validate({ amount: 500000, rate: 9, tenure: 12.5 }).tenure);
});

test("balance starts at the loan amount and ends near zero", () => {
  const balances = balanceSchedule(500000, 9, 36);
  assert.equal(balances.length, 37);
  assert.equal(balances[0], 500000);
  assert.ok(balances[36] < 0.01);
});
