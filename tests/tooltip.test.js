// Runs positionTooltip from app.js with a made-up window and box size.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const source = fs.readFileSync(path.join(__dirname, "../app.js"), "utf8");
const code = source.match(/function positionTooltip\(evt\) \{[\s\S]*?\n {2}\}/)[0];

function place(window, box, clientX, clientY) {
  const tooltip = { offsetWidth: box.w, offsetHeight: box.h, style: {} };
  vm.runInNewContext(`${code}; positionTooltip(evt);`, { window, tooltip, evt: { clientX, clientY } });
  return { x: parseFloat(tooltip.style.left), y: parseFloat(tooltip.style.top) };
}

test("on a phone the box stays on the screen and off the tapped point", () => {
  const box = { w: 239, h: 149 };
  for (const window of [{ innerWidth: 390, innerHeight: 844 }, { innerWidth: 320, innerHeight: 568 }]) {
    for (let cx = 1; cx < window.innerWidth; cx += 13) {
      for (let cy = 1; cy < window.innerHeight; cy += 13) {
        const { x, y } = place(window, box, cx, cy);
        const at = `tap ${cx},${cy} box ${x},${y}`;
        assert.ok(x >= 10 && x + box.w <= window.innerWidth - 10, at);
        assert.ok(y >= 10 && y + box.h <= window.innerHeight, at);
        assert.ok(cx < x || cx > x + box.w || cy < y || cy > y + box.h, at);
      }
    }
  }
});

test("on a wide screen the box is beside the pointer", () => {
  const window = { innerWidth: 1440, innerHeight: 900 };
  const box = { w: 264, h: 160 };
  assert.deepEqual(place(window, box, 678, 450), { x: 692, y: 440 });
  assert.deepEqual(place(window, box, 1400, 450), { x: 1122, y: 440 });
});
