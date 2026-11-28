import { test } from "node:test";
import assert from "node:assert/strict";
import { classifyAqi, formatName, particleProfile, ZONES } from "../src/aqi.js";
import { buildUrl, parseResponse, fetchRegions, searchRegion } from "../src/api.js";
import { validateQuery } from "../src/validate.js";

test("zones follow the AQI ranges", () => {
  const cases = [[0, "HEALTHY ZONE"], [50, "HEALTHY ZONE"], [51, "GOOD ZONE"], [100, "GOOD ZONE"],
    [101, "NORMAL ZONE"], [150, "NORMAL ZONE"], [151, "BAD ZONE"], [200, "BAD ZONE"],
    [201, "HELL ZONE"], [500, "HELL ZONE"], [750, "HELL ZONE"]];
  for (const [aqi, name] of cases) assert.equal(classifyAqi(aqi).name, name, `AQI ${aqi}`);
});

test("decimals round to the nearest AQI", () => {
  assert.equal(classifyAqi(50.4).name, "HEALTHY ZONE");
  assert.equal(classifyAqi(50.6).name, "GOOD ZONE");
});

test("invalid AQI values return null", () => {
  for (const bad of [-1, NaN, Infinity, null, undefined, "80"]) assert.equal(classifyAqi(bad), null);
});

test("every zone name is capitalised and has pros and cons", () => {
  for (const z of ZONES) {
    assert.equal(z.name, z.name.toUpperCase());
    assert.ok(z.pros.length > 0 && z.cons.length > 0);
  }
});

test("formatName uppercases and tidies spaces", () => {
  assert.equal(formatName("  new   york "), "NEW YORK");
  assert.equal(formatName(undefined), "");
});

test("particle profile grows with AQI and stays in bounds", () => {
  assert.ok(particleProfile(300).count > particleProfile(20).count);
  assert.equal(particleProfile(9999).count, 3000);
  assert.equal(particleProfile(NaN).count, 250);
});

test("buildUrl joins coordinates for one request", () => {
  const url = buildUrl([{ lat: 1, lon: 2 }, { lat: 3, lon: 4 }]);
  assert.match(url, /latitude=1,3&longitude=2,4/);
});

test("parseResponse handles a single object and an array", () => {
  const region = { name: "patna", lat: 1, lon: 2 };
  const one = parseResponse({ current: { us_aqi: 80, time: "t" } }, [region]);
  assert.equal(one[0].name, "PATNA");
  assert.equal(one[0].aqi, 80);
  const many = parseResponse([{ current: { us_aqi: 10 } }, {}], [region, region]);
  assert.equal(many[0].aqi, 10);
  assert.equal(many[1].aqi, null);
});

test("fetchRegions throws on a failed request", async () => {
  const failing = async () => ({ ok: false, status: 500 });
  await assert.rejects(() => fetchRegions([{ name: "x", lat: 0, lon: 0 }], failing));
});

test("searchRegion returns an uppercase region or null", async () => {
  const hit = async () => ({ ok: true, json: async () => ({ results: [{ name: "Ranchi", latitude: 23.3, longitude: 85.3 }] }) });
  const miss = async () => ({ ok: true, json: async () => ({}) });
  assert.equal((await searchRegion("ranchi", hit)).name, "RANCHI");
  assert.equal(await searchRegion("zzzz", miss), null);
});

test("validateQuery accepts names and rejects unsafe input", () => {
  assert.equal(validateQuery("New Delhi").ok, true);
  assert.equal(validateQuery("São Paulo").ok, true);
  for (const bad of ["", "a", "<script>alert(1)</script>", "x".repeat(61), "Patna; DROP"]) {
    assert.equal(validateQuery(bad).ok, false, bad);
  }
});
