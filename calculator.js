const display = document.querySelector("#display");
const expression = document.querySelector("#expression");
const keys = document.querySelector(".keys");
const historyList = document.querySelector("#history-list");
const clearHistoryButton = document.querySelector(".history-clear");

let displayValue = "0";
let storedValue = null;
let pendingOperator = null;
let waitingForOperand = false;
let expressionPrefix = "";
const calculationHistory = [];

function render() {
  display.textContent = displayValue;
  expression.textContent = pendingOperator
    ? `${expressionPrefix}${waitingForOperand ? "" : ` ${displayValue}`}`
    : expressionPrefix || (displayValue === "0" ? "" : displayValue);
}

function renderHistory() {
  historyList.replaceChildren();

  for (const entry of calculationHistory) {
    const item = document.createElement("li");
    item.textContent = entry;
    historyList.append(item);
  }

  if (calculationHistory.length === 0) {
    const emptyMessage = document.createElement("li");
    emptyMessage.className = "history-empty";
    emptyMessage.textContent = "Your calculations will appear here.";
    historyList.append(emptyMessage);
  }
}

function addToHistory(calculation, result) {
  calculationHistory.unshift(`${calculation} ${result}`);
  calculationHistory.length = Math.min(calculationHistory.length, 10);
  renderHistory();
}

function clearHistory() {
  calculationHistory.length = 0;
  renderHistory();
}

function inputNumber(number) {
  if (displayValue === "Error" || waitingForOperand) {
    if (!pendingOperator) {
      expressionPrefix = "";
    }
    displayValue = number;
    waitingForOperand = false;
  } else if (displayValue === "0") {
    displayValue = number;
  } else if (displayValue.replace("-", "").length < 12) {
    displayValue += number;
  }
  render();
}

function inputDecimal() {
  if (displayValue === "Error" || waitingForOperand) {
    if (!pendingOperator) {
      expressionPrefix = "";
    }
    displayValue = "0.";
    waitingForOperand = false;
  } else if (!displayValue.includes(".")) {
    displayValue += ".";
  }
  render();
}

function calculate(left, right, operator) {
  switch (operator) {
    case "+":
      return left + right;
    case "−":
      return left - right;
    case "×":
      return left * right;
    case "÷":
      return right === 0 ? null : left / right;
    default:
      return right;
  }
}

function formatResult(value) {
  if (value === null || !Number.isFinite(value)) {
    return "Error";
  }
  return String(Number(value.toPrecision(10)));
}

function chooseOperator(operator) {
  const inputValue = Number(displayValue);
  if (!Number.isFinite(inputValue)) {
    clearCalculator();
    return;
  }

  if (pendingOperator && !waitingForOperand) {
    const result = calculate(storedValue, inputValue, pendingOperator);
    const calculation = `${expressionPrefix} ${displayValue} =`;
    displayValue = formatResult(result);
    if (displayValue === "Error") {
      expressionPrefix = calculation;
      addToHistory(calculation, displayValue);
      storedValue = null;
      pendingOperator = null;
      waitingForOperand = true;
      render();
      return;
    }
    storedValue = Number(displayValue);
    expressionPrefix = `${expressionPrefix} ${inputValue} ${operator}`;
  } else if (pendingOperator) {
    expressionPrefix = `${expressionPrefix.slice(0, -1)}${operator}`;
  } else {
    storedValue = inputValue;
    expressionPrefix = `${displayValue} ${operator}`;
  }

  pendingOperator = operator;
  waitingForOperand = true;
  render();
}

function performCalculation() {
  if (!pendingOperator || storedValue === null || waitingForOperand) {
    return;
  }

  const calculation = `${expressionPrefix} ${displayValue} =`;
  displayValue = formatResult(
    calculate(storedValue, Number(displayValue), pendingOperator)
  );
  expressionPrefix = calculation;
  addToHistory(calculation, displayValue);
  storedValue = null;
  pendingOperator = null;
  waitingForOperand = true;
  render();
}

function clearCalculator() {
  displayValue = "0";
  storedValue = null;
  pendingOperator = null;
  waitingForOperand = false;
  expressionPrefix = "";
  render();
}

function deleteDigit() {
  if (displayValue === "Error" || waitingForOperand) {
    clearCalculator();
    return;
  }
  displayValue = displayValue.length > 1 ? displayValue.slice(0, -1) : "0";
  if (displayValue === "-") {
    displayValue = "0";
  }
  render();
}

function handleAction(action) {
  if (action === "clear") {
    clearCalculator();
  } else if (action === "delete") {
    deleteDigit();
  } else if (action === "decimal") {
    inputDecimal();
  } else if (action === "equals") {
    performCalculation();
  }
}

keys.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) {
    return;
  }

  if (button.dataset.number !== undefined) {
    inputNumber(button.dataset.number);
  } else if (button.dataset.operator) {
    chooseOperator(button.dataset.operator);
  } else if (button.dataset.action) {
    handleAction(button.dataset.action);
  }
});

clearHistoryButton.addEventListener("click", clearHistory);

document.addEventListener("keydown", (event) => {
  if (/^[0-9]$/.test(event.key)) {
    inputNumber(event.key);
  } else if (event.key === ".") {
    inputDecimal();
  } else if (["+", "-", "*", "/"].includes(event.key)) {
    event.preventDefault();
    chooseOperator({ "-": "−", "*": "×", "/": "÷" }[event.key] || event.key);
  } else if (event.key === "Enter" || event.key === "=") {
    event.preventDefault();
    performCalculation();
  } else if (event.key === "Backspace") {
    deleteDigit();
  } else if (event.key === "Escape") {
    clearCalculator();
  }
});
