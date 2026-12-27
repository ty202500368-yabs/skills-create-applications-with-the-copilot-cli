#!/usr/bin/env node

// Supported operations: addition (+), subtraction (-), multiplication (*), division (/),
// modulo (%), exponentiation (**), and square root (sqrt).
function requireFiniteNumber(value, name) {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new TypeError(`${name} must be a finite number.`);
  }
}

function modulo(a, b) {
  requireFiniteNumber(a, "First operand");
  requireFiniteNumber(b, "Second operand");
  if (b === 0) {
    throw new Error("Cannot modulo by zero.");
  }
  return a % b;
}

function power(base, exponent) {
  requireFiniteNumber(base, "Base");
  requireFiniteNumber(exponent, "Exponent");
  const result = base ** exponent;
  if (!Number.isFinite(result)) {
    throw new Error("Power result must be a finite number.");
  }
  return result;
}

function squareRoot(n) {
  requireFiniteNumber(n, "Input");
  if (n < 0) {
    throw new Error("Cannot calculate the square root of a negative number.");
  }
  return Math.sqrt(n);
}

function calculate(left, operator, right) {
  requireFiniteNumber(left, "First operand");
  requireFiniteNumber(right, "Second operand");

  switch (operator) {
    case "+":
      return left + right;
    case "-":
      return left - right;
    case "*":
      return left * right;
    case "/":
      if (right === 0) {
        throw new Error("Cannot divide by zero.");
      }
      return left / right;
    case "%":
      return modulo(left, right);
    case "**":
      return power(left, right);
    default:
      throw new Error(`Unsupported operator: ${operator}`);
  }
}

function parseOperand(value) {
  const number = value.trim() === "" ? NaN : Number(value);
  if (!Number.isFinite(number)) {
    throw new Error("Both operands must be finite numbers.");
  }
  return number;
}

function main() {
  const args = process.argv.slice(2);
  const isSquareRoot = args[0] === "sqrt";
  if (args.length !== (isSquareRoot ? 2 : 3)) {
    console.error(
      "Usage: node src/calculator.js <number> <+|-|*|/|%|**> <number> | node src/calculator.js sqrt <number>",
    );
    process.exitCode = 1;
    return;
  }

  try {
    if (isSquareRoot) {
      console.log(squareRoot(parseOperand(args[1])));
    } else {
      const [leftArg, operator, rightArg] = args;
      console.log(calculate(parseOperand(leftArg), operator, parseOperand(rightArg)));
    }
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}

if (require.main === module) {
  main();
}

module.exports = { calculate, modulo, power, squareRoot };
