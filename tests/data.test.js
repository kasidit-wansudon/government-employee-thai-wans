// The data lives inside app.js; the tests read the three literals from there.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const source = fs.readFileSync(path.join(__dirname, "../app.js"), "utf8");
function literal(pattern) {
  const match = source.match(pattern);
  assert.ok(match, `not found in app.js: ${pattern}`);
  return vm.runInNewContext(`(${match[1]})`);
}
const provinces = literal(/var provinceData = (\{[\s\S]*?\n {2}\});/);
const metros = literal(/var metroData = (\[[\s\S]*?\n {2}\]);/);
const topo = literal(/var thailandTopo = (\{.*\});?\n/);
// The two shapes of Songkhla lake are left out by the map
const shapes = topo.objects.province.geometries.map((g) => g.properties).filter((p) => p.ID_1 !== 39 && p.ID_1 !== 64);

test("every province on the map has data and the other way round", () => {
  assert.equal(shapes.length, 76);
  assert.deepEqual(Array.from(shapes, (p) => p.NAME_1).sort(), Object.keys(provinces).sort());
});

test("the share is employees divided by labour force", () => {
  for (const [name, p] of Object.entries(provinces)) {
    const share = (p.govEmployees / p.totalLabor) * 100;
    assert.ok(Math.abs(share - p.govShare) <= 0.011, `${name}: ${p.govShare} instead of ${share.toFixed(2)}`);
  }
});

test("city circles show the same numbers as their province", () => {
  const byName = Object.fromEntries(Object.values(provinces).map((p) => [p.nameTH, p]));
  for (const city of metros) {
    const p = byName[city.name];
    assert.ok(p, city.name);
    for (const key of ["govEmployees", "totalLabor", "govShare"]) assert.equal(city[key], p[key], `${city.name} ${key}`);
  }
});
