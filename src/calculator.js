#!/usr/bin/env node

// Supported operations: addition (+), subtraction (-), multiplication (*), division (/),
// modulo (%), exponentiation (**), and square root (sqrt).
function calculate(left, operator, right) {
  const supportedOperators = ["+", "-", "*", "/", "%", "**", "sqrt"];
  if (!supportedOperators.includes(operator)) {
    throw new Error(`Unsupported operator: ${operator}`);
  }

  if (operator === "sqrt") {
    if (!Number.isFinite(left)) {
      throw new Error("Operand must be a finite number.");
    }
    if (left < 0) {
      throw new Error("Cannot take the square root of a negative number.");
    }
    return Math.sqrt(left);
  }

  if (!Number.isFinite(left) || !Number.isFinite(right)) {
    throw new Error("Both operands must be finite numbers.");
  }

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
      if (right === 0) {
        throw new Error("Cannot modulo by zero.");
      }
      return left % right;
    case "**":
      return left ** right;
    default:
      throw new Error(`Unsupported operator: ${operator}`);
  }
}

function main() {
  const args = process.argv.slice(2);
  const isSquareRoot = args[0] === "sqrt";
  if (args.length !== (isSquareRoot ? 2 : 3)) {
    console.error(
      "Usage: node src/calculator.js <number> <+|-|*|/|%|**> <number> | sqrt <number>",
    );
    process.exitCode = 1;
    return;
  }

  if (isSquareRoot) {
    try {
      console.log(calculate(Number(args[1]), "sqrt"));
    } catch (error) {
      console.error(error.message);
      process.exitCode = 1;
    }
    return;
  }

  const [leftArg, operator, rightArg] = args;
  const left = Number(leftArg);
  const right = Number(rightArg);

  try {
    console.log(calculate(left, operator, right));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}

if (require.main === module) {
  main();
}

module.exports = { calculate };
