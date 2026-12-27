const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const path = require("node:path");
const test = require("node:test");
const { calculate } = require("../calculator");

const calculatorPath = path.join(__dirname, "..", "calculator.js");

test("calculates the examples shown in calc-basic-operations.png", () => {
  const examples = [
    [2, "+", 3, 5],
    [10, "-", 4, 6],
    [45, "*", 2, 90],
    [20, "/", 5, 4],
  ];

  for (const [left, operator, right, expected] of examples) {
    assert.equal(calculate(left, operator, right), expected);
  }
});

test("supports decimal and negative operands", () => {
  assert.equal(calculate(-2.5, "+", 1.5), -1);
  assert.equal(calculate(-4, "-", -6), 2);
  assert.equal(calculate(-3, "*", 2.5), -7.5);
  assert.equal(calculate(7.5, "/", -2.5), -3);
});

test("throws when dividing by zero", () => {
  assert.throws(() => calculate(10, "/", 0), {
    message: "Cannot divide by zero.",
  });
});

test("throws for unsupported operators", () => {
  assert.throws(() => calculate(10, "%", 3), {
    message: "Unsupported operator: %",
  });
});

test("CLI prints the result for valid input", () => {
  const result = spawnSync(
    process.execPath,
    [calculatorPath, "45", "*", "2"],
    { encoding: "utf8" },
  );

  assert.equal(result.status, 0);
  assert.equal(result.stdout, "90\n");
  assert.equal(result.stderr, "");
});

test("CLI reports division by zero", () => {
  const result = spawnSync(
    process.execPath,
    [calculatorPath, "20", "/", "0"],
    { encoding: "utf8" },
  );

  assert.equal(result.status, 1);
  assert.equal(result.stdout, "");
  assert.equal(result.stderr, "Cannot divide by zero.\n");
});

test("CLI rejects missing arguments", () => {
  const result = spawnSync(process.execPath, [calculatorPath], {
    encoding: "utf8",
  });

  assert.equal(result.status, 1);
  assert.match(result.stderr, /^Usage:/);
});

test("CLI rejects non-numeric operands", () => {
  const result = spawnSync(
    process.execPath,
    [calculatorPath, "two", "+", "3"],
    { encoding: "utf8" },
  );

  assert.equal(result.status, 1);
  assert.equal(result.stderr, "Both operands must be finite numbers.\n");
});
