// Runs the rulebook straight out of index.html, so the page stays a single file with no build step.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import vm from "node:vm";

const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const from = html.indexOf("const MARKETS = [");
const to = html.indexOf("/* ---------------- state");
assert.ok(from > 0 && to > from, "rulebook markers not found in index.html");
const { MARKETS, ACTS, LAWS, FLAGS, STEPS, strictest } = vm.runInNewContext(
  html.slice(from, to) + "\n;({ MARKETS, ACTS, LAWS, FLAGS, STEPS, strictest })",
);

const read = (text, posture = {}) => ({
  m: new Set(MARKETS.filter((x) => x.re.test(text)).map((x) => x.id)),
  a: new Set(ACTS.filter((x) => x.re.test(text)).map((x) => x.id)),
  p: { redact: "no", hosting: "public", human: "no", ...posture },
});
const laws = (c) => LAWS.filter((l) => c.m.has(l.m) && l.if(c)).map((l) => l.n);
const flags = (c) => FLAGS.filter((f) => f.if(c)).map((f) => (typeof f.t === "function" ? f.t(c) : f.t));
const some = (list, re) => list.some((x) => re.test(x));

test("Indian lending app: finds the market, the activity and the lending rules", () => {
  const c = read("A personal loan app for salaried users in India");
  assert.ok(c.m.has("in") && c.a.has("lending"));
  assert.ok(some(laws(c), /Digital Lending/));
  assert.ok(some(laws(c), /Digital Personal Data Protection/));
});

test("a non-lending product isn't given lending rules", () => {
  assert.ok(!some(laws(read("A UPI payments app for merchants in India")), /Digital Lending/));
});

test("payments in India: payment data storage rule applies", () => {
  assert.ok(some(laws(read("A UPI payments app for merchants in India")), /Storage of Payment System Data/));
});

test("raw financial data reaching a model is flagged, and redaction clears it", () => {
  const text = "India app that sends bank statements to OpenAI";
  const re = /Raw financial data/;
  assert.ok(some(flags(read(text)), re));
  assert.ok(!some(flags(read(text, { redact: "yes" })), re));
});

test("automated credit decisions without a person are flagged, and review clears it", () => {
  const text = "US lending app with instant approval";
  const re = /no human in the loop/;
  assert.ok(some(flags(read(text)), re));
  assert.ok(!some(flags(read(text, { human: "yes" })), re));
});

test("several markets: the tightest breach clock wins", () => {
  assert.match(strictest(read("Payments in India, Germany and the US")), /6 h/);
});

test("every market has at least one rule, and there are ten launch steps", () => {
  for (const m of MARKETS) assert.ok(LAWS.some((l) => l.m === m.id), m.name);
  assert.equal(STEPS.length, 10);
});

test("the page tells the browser to block every outgoing connection", () => {
  assert.match(html, /http-equiv="Content-Security-Policy"[^>]*connect-src 'none'/);
  assert.doesNotMatch(html, /<(script|link|img|iframe)[^>]+(src|href)=["']https?:/i);
});
