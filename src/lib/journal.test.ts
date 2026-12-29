// Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { isOwner, isValidDate, monthGrid, shiftMonth, today, shiftDay } from "./journal.ts";

test("today uses Jakarta time, not UTC", () => {
  // 2026-12-31 18:00 UTC is already Jan 1 in WIB (UTC+7).
  assert.equal(today(new Date("2026-12-31T18:00:00Z")), "2027-01-01");
});

test("isValidDate rejects impossible dates", () => {
  assert.equal(isValidDate("2026-02-28"), true);
  assert.equal(isValidDate("2026-02-30"), false);
  assert.equal(isValidDate("2026-2-3"), false);
  assert.equal(isValidDate("../etc"), false);
});

test("monthGrid is Monday-first with correct length", () => {
  const g = monthGrid("2026-12"); // Dec 1 2026 is a Tuesday
  assert.equal(g[0], null);
  assert.equal(g[1], "2026-12-01");
  assert.equal(g.at(-1), "2026-12-31");
  assert.equal(monthGrid("2028-02").filter(Boolean).length, 29);
});

test("month/day shifting crosses year boundaries", () => {
  assert.equal(shiftMonth("2026-12", 1), "2027-01");
  assert.equal(shiftMonth("2026-01", -1), "2025-12");
  assert.equal(shiftDay("2026-12-31", 1), "2027-01-01");
});

test("isOwner fails closed", () => {
  assert.equal(isOwner("Me@Gmail.com", "me@gmail.com"), true);
  assert.equal(isOwner("other@gmail.com", "me@gmail.com"), false);
  assert.equal(isOwner("me@gmail.com", undefined), false);
  assert.equal(isOwner(undefined, undefined), false);
});
