import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";

const root = path.resolve(".");
const tests = [];
const suiteStack = [];

function formatName(name) {
  return [...suiteStack, name].join(" > ");
}

globalThis.describe = (name, fn) => {
  suiteStack.push(name);
  try {
    fn();
  } finally {
    suiteStack.pop();
  }
};

globalThis.it = globalThis.test = (name, fn) => {
  tests.push({ name: formatName(name), fn });
};

function deepMatch(actual, expected) {
  for (const [key, value] of Object.entries(expected)) {
    if (value && typeof value === "object" && !Array.isArray(value)) {
      deepMatch(actual[key], value);
    } else {
      assert.deepEqual(actual[key], value);
    }
  }
}

function makeExpect(actual, negate = false) {
  const check = (pass, message) => {
    if (negate ? pass : !pass) {
      throw new Error(message);
    }
  };
  const api = {
    get not() {
      return makeExpect(actual, !negate);
    },
    toBe(expected) {
      check(Object.is(actual, expected), `expected ${actual} to be ${expected}`);
    },
    toEqual(expected) {
      if (negate) assert.notDeepEqual(actual, expected);
      else assert.deepEqual(actual, expected);
    },
    toMatchObject(expected) {
      if (negate) {
        assert.throws(() => deepMatch(actual, expected));
      } else {
        deepMatch(actual, expected);
      }
    },
    toContain(expected) {
      check(actual.includes(expected), `expected value to contain ${expected}`);
    },
    toBeTruthy() {
      check(Boolean(actual), "expected value to be truthy");
    },
    toBeFalsy() {
      check(!actual, "expected value to be falsy");
    },
    toBeDefined() {
      check(actual !== undefined, "expected value to be defined");
    },
    toBeGreaterThan(expected) {
      check(actual > expected, `expected ${actual} > ${expected}`);
    },
    toBeGreaterThanOrEqual(expected) {
      check(actual >= expected, `expected ${actual} >= ${expected}`);
    },
    toBeLessThanOrEqual(expected) {
      check(actual <= expected, `expected ${actual} <= ${expected}`);
    },
    toThrow(match) {
      let threw = false;
      try {
        actual();
      } catch (error) {
        threw = true;
        if (match) {
          const text = String(error.message || error);
          check(match instanceof RegExp ? match.test(text) : text.includes(match), `error ${text} did not match ${match}`);
        }
      }
      check(threw, "expected function to throw");
    }
  };
  return api;
}

globalThis.expect = makeExpect;

function findTestFiles(dir) {
  const found = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) found.push(...findTestFiles(full));
    if (entry.isFile() && entry.name.endsWith(".test.ts")) found.push(full);
  }
  return found;
}

const testFiles = findTestFiles(path.join(root, "packages")).sort();
for (const file of testFiles) {
  await import(pathToFileURL(file).href);
}

let failed = 0;
for (const testCase of tests) {
  try {
    await testCase.fn();
    console.log(`ok ${testCase.name}`);
  } catch (error) {
    failed += 1;
    console.error(`not ok ${testCase.name}`);
    console.error(error.stack || error.message || error);
  }
}

console.log(`\n${tests.length - failed}/${tests.length} tests passed`);
if (failed > 0) process.exit(1);
