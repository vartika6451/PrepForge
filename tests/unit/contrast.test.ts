import { test } from "node:test";
import assert from "node:assert/strict";
import { contrastRatio } from "../../src/lib/contrast.ts";

const SURFACE = "#CFCCC6";
const SURFACE_SECONDARY = "#BBB7B0";

// Must match the --color-status-* tokens in src/app/globals.css.
const STATUS = {
  success: "#14532D",
  warning: "#78350F",
  danger: "#7F1D1D",
  info: "#1E3A8A",
};

test("status text colours meet WCAG AA (4.5:1) on surface and surface-secondary", () => {
  for (const [name, colour] of Object.entries(STATUS)) {
    for (const bg of [SURFACE, SURFACE_SECONDARY]) {
      const ratio = contrastRatio(colour, bg);
      assert.ok(ratio >= 4.5, `${name} ${colour} on ${bg} is ${ratio.toFixed(2)}`);
    }
  }
});

test("body, heading and accent button pairs meet AA", () => {
  assert.ok(contrastRatio("#272624", "#AAA7A3") >= 4.5);
  assert.ok(contrastRatio("#383431", "#AAA7A3") >= 4.5);
  assert.ok(contrastRatio("#383431", SURFACE) >= 4.5);
  assert.ok(contrastRatio("#FFFFFF", "#A34823") >= 4.5);
  assert.ok(contrastRatio("#FFFFFF", "#8F3D1C") >= 4.5);
});

test("contrastRatio is symmetric and 21 for black on white", () => {
  assert.equal(Math.round(contrastRatio("#000000", "#FFFFFF")), 21);
  assert.equal(contrastRatio("#123456", "#abcdef"), contrastRatio("#abcdef", "#123456"));
});
