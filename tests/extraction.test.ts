import assert from "node:assert/strict";
import { test } from "node:test";
import {
  extractBlueprintDeterministically as extract,
  MAX_PROMPT_CHARS,
  validateExtractionPrompt,
} from "../src/engine/extraction";

test("ordinary words do not create artificial AI, API or ML requirements", () => {
  const result = extract("Build a retail website with email signup and rapid checkout");
  assert.ok(!result.requiredCapabilities.includes("ML"));
  assert.ok(!result.requiredCapabilities.includes("Backend"));
});

test("explicit AI, APIs and cloud requirements are still detected", () => {
  const result = extract("Build an AI dashboard with APIs and AWS deployment in 1 week for 5 members");
  for (const domain of ["ML", "Frontend", "Backend", "Cloud"]) {
    assert.ok(result.requiredCapabilities.includes(domain));
  }
  assert.equal(result.timeline, "1 week");
  assert.equal(result.teamSize, 5);
});

test("singular and plural numeric timelines agree", () => {
  assert.equal(extract("Build a tool in 1 month").timeline, "1 month");
  assert.equal(extract("Build a tool in two weeks").timeline, "2 weeks");
});

test("a duration after 'have' or 'need' is not read as a team size", () => {
  assert.equal(extract("We have 2 weeks to build a campus app").teamSize, 4);
  assert.equal(extract("Need 10 days to ship a recipe website").teamSize, 4);
  assert.equal(extract("Build a notes app with 8 hours left").teamSize, 4);
  assert.equal(extract("We need 3 developers to build a campus app").teamSize, 3);
  assert.equal(extract("Build it with 6 in 2 weeks").teamSize, 6);
});

test("a time of day does not add a Product requirement", () => {
  assert.ok(!extract("Build a recipe website, demo at 5 pm on Friday").requiredCapabilities.includes("Product"));
  assert.ok(!extract("Build a recipe website, demo at 5:30pm").requiredCapabilities.includes("Product"));
  assert.ok(extract("Build a roadmap tool and we need a PM").requiredCapabilities.includes("Product"));
});

test("the extraction endpoint refuses empty and oversized prompts", () => {
  assert.equal(validateExtractionPrompt("Build a campus app"), null);
  assert.ok(validateExtractionPrompt(undefined));
  assert.ok(validateExtractionPrompt("   "));
  assert.equal(validateExtractionPrompt("a".repeat(MAX_PROMPT_CHARS)), null);
  assert.ok(validateExtractionPrompt("a".repeat(MAX_PROMPT_CHARS + 1)));
});
