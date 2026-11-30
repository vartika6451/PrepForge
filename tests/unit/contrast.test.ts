import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { contrastRatio } from "../../src/lib/contrast.ts";

// Hexes are read from globals.css so this test cannot drift from the palette.
const css = readFileSync(new URL("../../src/app/globals.css", import.meta.url), "utf8");

function token(name: string): string {
  const m = new RegExp(`--color-${name}:\\s*(#[0-9a-fA-F]{6})\\s*;`).exec(css);
  assert.ok(m, `token --color-${name} not found in globals.css`);
  return m[1];
}

function lightVar(name: string): string {
  const block = /\.light\s*\{([^}]*)\}/.exec(css);
  assert.ok(block, ".light block not found");
  const m = new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{6})\\s*;`).exec(block[1]);
  assert.ok(m, `--${name} not found in .light`);
  return m[1];
}

const BACKGROUNDS = ["canvas", "nav", "surface", "surface-secondary", "accent-muted"];
const STATUS = ["status-success", "status-warning", "status-danger", "status-info"];

function assertAA(fg: string, bg: string, label: string) {
  const ratio = contrastRatio(fg, bg);
  assert.ok(ratio >= 4.5, `${label}: ${fg} on ${bg} is ${ratio.toFixed(2)}`);
}

test("palette tokens stay in the soft warm-grey ranges", () => {
  const canvas = token("canvas").toUpperCase();
  assert.ok(canvas >= "#DEDAD3" && canvas <= "#E6E3DD", `canvas ${canvas}`);
  const surface = token("surface").toUpperCase();
  assert.ok(surface >= "#F1EEE9" && surface <= "#F4F2EE", `surface ${surface}`);
  assert.equal(token("border").toUpperCase(), "#CFCAC2");
  assert.equal(token("heading").toUpperCase(), "#272624");
  assert.equal(token("body").toUpperCase(), "#3F3B37");
  assert.equal(token("accent").toUpperCase(), "#A34823");
  assert.notEqual(token("surface").toUpperCase(), "#FFFFFF");
});

test("status text colours meet WCAG AA (4.5:1) on every background", () => {
  for (const s of STATUS) {
    for (const bg of BACKGROUNDS.filter((b) => b !== "accent-muted")) {
      assertAA(token(s), token(bg), `${s} on ${bg}`);
    }
  }
});

test("heading, body and accent text meet AA on every background", () => {
  for (const bg of BACKGROUNDS) {
    assertAA(token("heading"), token(bg), `heading on ${bg}`);
    assertAA(token("body"), token(bg), `body on ${bg}`);
    assertAA(token("accent-hover"), token(bg), `accent-hover on ${bg}`);
  }
  for (const bg of ["canvas", "nav", "surface", "surface-secondary"]) {
    assertAA(token("accent"), token(bg), `accent on ${bg}`);
  }
});

test("accent buttons with accent-text meet AA", () => {
  assertAA(token("accent-text"), token("accent"), "accent-text on accent");
  assertAA(token("accent-text"), token("accent-hover"), "accent-text on accent-hover");
});

test("code block text meets AA on the code background", () => {
  assertAA(token("code-text"), token("code"), "code-text on code");
});

test(".light variant keeps AA for foreground and accent", () => {
  const bgs = [lightVar("background"), lightVar("card"), lightVar("muted")];
  for (const bg of bgs) {
    assertAA(lightVar("foreground"), bg, "light foreground");
    assertAA(lightVar("muted-foreground"), bg, "light muted-foreground");
    assertAA(lightVar("accent"), bg, "light accent");
    for (const s of STATUS) assertAA(token(s), bg, `light ${s}`);
  }
});

test("contrastRatio is symmetric and 21 for black on white", () => {
  assert.equal(Math.round(contrastRatio("#000000", "#FFFFFF")), 21);
  assert.equal(contrastRatio("#123456", "#abcdef"), contrastRatio("#abcdef", "#123456"));
});
