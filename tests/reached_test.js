// node tests/reached_test.js — the milestones the page announces (arcade:reached events).
"use strict";
const assert = require("assert");
const path = require("path");
const fs = require("fs");

const page = fs.readFileSync(path.join(__dirname, "..", "web", "index.html"), "utf8");
const source = page.slice(page.indexOf("function reached(id)"), page.indexOf("const cam = {"));
const got = [];
const window = new EventTarget();
window.addEventListener("arcade:reached", (e) => got.push(e.detail));
const {hallReached} = new Function("window", "CustomEvent", source + "return {reached, hallReached};")(window, CustomEvent);

const halls = [{id: "lobby"}, {id: "2016"}, {id: "2026"}];
hallReached(null, halls[2], halls);       // where a link put the visitor
hallReached(halls[1], halls[0], halls);   // back to the lobby
assert.deepStrictEqual(got, []);
hallReached(halls[0], halls[1], halls);
assert.deepStrictEqual(got, ["entered-a-hall"]);
hallReached(halls[1], halls[2], halls);
assert.deepStrictEqual(got, ["entered-a-hall", "entered-a-hall", "reached-newest-hall"]);

assert.ok(page.includes('if (arrived) reached("read-a-placard");'));
assert.ok(page.includes('it.go(); reached("used-directory");'));
assert.ok(/startAt\(\);\n +arrived = true;/.test(page));
console.log("reached: ok");
