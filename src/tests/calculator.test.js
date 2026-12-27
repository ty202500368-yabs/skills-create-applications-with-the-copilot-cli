const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const path = require("node:path");
const test = require("node:test");
const { calculate, modulo, power, squareRoot } = require("../calculator");

const calculatorPath = path.join(__dirname, "..", "calculator.js");

function runCalculator(...args) {
  return spawnSync(process.execPath, [calculatorPath, ...args], {
    encoding: "utf8",
  });
}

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
  assert.throws(() => calculate(10, "?", 3), {
    message: "Unsupported operator: ?",
  });
});

test("calculates modulo and rejects a zero divisor", () => {
  assert.equal(modulo(8, 3), 2);
  assert.equal(modulo(-7, 3), -1);
  assert.throws(() => modulo(8, 0), {
    message: "Cannot modulo by zero.",
  });
});

test("calculates powers and rejects non-finite results", () => {
  assert.equal(power(2, 3), 8);
  assert.equal(power(2, -2), 0.25);
  assert.equal(power(5, 0), 1);
  assert.throws(() => power(0, -1), {
    message: "Power result must be a finite number.",
  });
});

test("calculates square roots and rejects negative inputs", () => {
  assert.equal(squareRoot(0), 0);
  assert.equal(squareRoot(16), 4);
  assert.equal(squareRoot(2), Math.sqrt(2));
  assert.throws(() => squareRoot(-1), {
    message: "Cannot calculate the square root of a negative number.",
  });
});

test("rejects non-finite inputs to the exported operations", () => {
  assert.throws(() => modulo(Infinity, 2), TypeError);
  assert.throws(() => power(2, NaN), TypeError);
  assert.throws(() => squareRoot(Infinity), TypeError);
});

test("CLI prints the result for valid input", () => {
  const result = runCalculator("45", "*", "2");

  assert.equal(result.status, 0);
  assert.equal(result.stdout, "90\n");
  assert.equal(result.stderr, "");
});

test("CLI calculates the examples shown in calc-extended-operations.png", () => {
  const examples = [
    [["5", "%", "2"], "1\n"],
    [["2", "**", "3"], "8\n"],
    [["sqrt", "16"], "4\n"],
  ];

  for (const [args, expected] of examples) {
    const result = runCalculator(...args);
    assert.equal(result.status, 0);
    assert.equal(result.stdout, expected);
    assert.equal(result.stderr, "");
  }
});

test("CLI reports division by zero", () => {
  const result = runCalculator("20", "/", "0");

  assert.equal(result.status, 1);
  assert.equal(result.stdout, "");
  assert.equal(result.stderr, "Cannot divide by zero.\n");
});

test("CLI reports modulo by zero and negative square roots", () => {
  const moduloResult = runCalculator("8", "%", "0");
  assert.equal(moduloResult.status, 1);
  assert.equal(moduloResult.stderr, "Cannot modulo by zero.\n");

  const squareRootResult = runCalculator("sqrt", "-1");
  assert.equal(squareRootResult.status, 1);
  assert.equal(
    squareRootResult.stderr,
    "Cannot calculate the square root of a negative number.\n",
  );
});

test("CLI rejects missing arguments", () => {
  const result = runCalculator();

  assert.equal(result.status, 1);
  assert.match(result.stderr, /^Usage:/);
});

test("CLI rejects non-numeric operands", () => {
  const result = runCalculator("two", "+", "3");

  assert.equal(result.status, 1);
  assert.equal(result.stderr, "Both operands must be finite numbers.\n");
});
