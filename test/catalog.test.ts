import test from "node:test";
import assert from "node:assert/strict";
import { calculate, offers, price } from "../src/catalog.ts";
test("catalogue baseline", () =>
	assert.deepEqual(Object.values(offers).map(price), [
		"$299",
		"$599",
		"$999",
		"From $1,299",
		"Custom quote",
	]));
test("standard features never charged twice", () => {
	for (const key of Object.keys(offers))
		assert.deepEqual(calculate(key, offers[key].includes, false).quote, []);
});
test("separate care and unpriced extras", () =>
	assert.deepEqual(calculate("starter", [2, 2, 0, 4], true), {
		once: "$599",
		quote: ["Editable CMS", "Supported booking integration"],
		monthly: "$59/month",
		review: true,
	}));
test("custom work needs a quote even with no extras", () => {
	for (const key of ["advanced", "repair"])
		assert.ok(calculate(key, [], false).review);
});
test("additional requirements flag manual review", () =>
	assert.ok(calculate("home", [], false, true).review));

test("existing sites only", () =>
	assert.ok(
		Object.values(offers).every((o) =>
			["Improvements", "Redesign"].includes(o.kind),
		),
	));
