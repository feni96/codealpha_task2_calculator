let currentInput = '0';
let previousInput = '';
let operation = null;
let resetScreen = false;
let history = JSON.parse(localStorage.getItem('calcHistory')) || [];
const display = document.getElementById('display');
const historyList = document.getElementById('historyList');
const historyPanel = document.getElementById('historyPanel');

// Update display
function updateDisplay() {
  display.textContent = currentInput;
}

// Append number or symbol
function appendNumber(num) {
  if (num === 'π') num = Math.PI;
  if (currentInput === '0' || resetScreen) {
    currentInput = num.toString();
    resetScreen = false;
  } else {
    if (currentInput.length < 12) currentInput += num;
  }
  updateDisplay();
}

function appendDecimal() {
  if (resetScreen) {
    currentInput = '0.';
    resetScreen = false;
  } else if (!currentInput.includes('.')) {
    currentInput += '.';
  }
  updateDisplay();
}

function appendOperator(op) {
  if (currentInput === '0' && previousInput === '') return;

  if (previousInput !== '' && !resetScreen) {
    calculate();
  }
  previousInput = currentInput;
  operation = op;
  resetScreen = true;
}

// Scientific calculations with history
function calculateScientific(func) {
  const num = parseFloat(currentInput);
  if (isNaN(num)) return;

  let result, expression;
  switch (func) {
    case 'sin':
      result = Math.sin(num * Math.PI / 180);
      expression = `sin(${num}°)`;
      break;
    case 'cos':
      result = Math.cos(num * Math.PI / 180);
      expression = `cos(${num}°)`;
      break;
    case 'tan':
      result = Math.tan(num * Math.PI / 180);
      expression = `tan(${num}°)`;
      break;
    case 'log':
      if (num <= 0) {
        currentInput = 'Error';
        updateDisplay();
        return;
      }
      result = Math.log10(num);
      expression = `log(${num})`;
      break;
    case 'ln':
      if (num <= 0) {
        currentInput = 'Error';
        updateDisplay();
        return;
      }
      result = Math.log(num);
      expression = `ln(${num})`;
      break;
    case 'sqrt':
      if (num < 0) {
        currentInput = 'Error';
        updateDisplay();
        return;
      }
      result = Math.sqrt(num);
      expression = `√(${num})`;
      break;
    default:
      return;
  }

  if (!isFinite(result)) {
    currentInput = 'Error';
    updateDisplay();
    return;
  }

  currentInput = parseFloat(result.toFixed(8)).toString();
  const fullExpr = `${expression} = ${currentInput}`;
  addToHistory(fullExpr);
  updateDisplay();
}

// Main calculation with history
function calculate() {
  if (operation === null || resetScreen || previousInput === '') return;

  const prev = parseFloat(previousInput);
  const current = parseFloat(currentInput);

  if (isNaN(prev) || isNaN(current)) return;

  let result;
  const opSymbol = operation === '*' ? '×' : 
                   operation === '/' ? '÷' : 
                   operation === '^' ? '^' : operation;

  const expression = `(${previousInput}) ${opSymbol} (${currentInput})`;

  switch (operation) {
    case '+': result = prev + current; break;
    case '-': result = prev - current; break;
    case '*': result = prev * current; break;
    case '/': result = current === 0 ? NaN : prev / current; break;
    case '^': result = Math.pow(prev, current); break;
    case '%': result = prev % current; break;
    default: return;
  }

  if (!isFinite(result)) {
    currentInput = 'Error';
    updateDisplay();
    return;
  }

  currentInput = parseFloat(result.toFixed(8)).toString();
  const fullExpr = `${expression} = ${currentInput}`;
  addToHistory(fullExpr);

  operation = null;
  previousInput = '';
  resetScreen = true;
  updateDisplay();
}

// History functions
function addToHistory(entry) {
  history.unshift(entry);
  if (history.length > 50) history.pop();
  saveHistory();
  renderHistory();
}

function renderHistory() {
  historyList.innerHTML = '';
  history.forEach(item => {
    const li = document.createElement('li');
    li.textContent = item;
    historyList.appendChild(li);
  });
}

function clearHistory() {
  history = [];
  saveHistory();
  renderHistory();
}

function saveHistory() {
  localStorage.setItem('calcHistory', JSON.stringify(history));
}

// Clear & backspace
function clearDisplay() {
  currentInput = '0';
  previousInput = '';
  operation = null;
  updateDisplay();
}

function backspace() {
  if (currentInput.length === 1 || currentInput === 'Error') {
    currentInput = '0';
  } else {
    currentInput = currentInput.slice(0, -1);
  }
  updateDisplay();
}

// Keyboard support
document.addEventListener('keydown', (e) => {
  if (/[0-9]/.test(e.key)) {
    e.preventDefault();
    appendNumber(e.key);
  } else if (e.key === '.') {
    e.preventDefault();
    appendDecimal();
  } else if (['+', '-'].includes(e.key)) {
    e.preventDefault();
    appendOperator(e.key);
  } else if (e.key === '*') {
    e.preventDefault();
    appendOperator('*');
  } else if (e.key === '/') {
    if (e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    appendOperator('/');
  } else if (e.key === '%') {
    e.preventDefault();
    appendOperator('%');
  } else if (e.key === 'Enter' || e.key === '=') {
    e.preventDefault();
    calculate();
  } else if (e.key === 'Escape') {
    clearDisplay();
  } else if (e.key === 'Backspace') {
    e.preventDefault();
    backspace();
  } else if (e.key === '(') {
    e.preventDefault();
    appendOperator('(');
  } else if (e.key === ')') {
    e.preventDefault();
    appendOperator(')');
  } else if (e.key === '^') {
    e.preventDefault();
    appendOperator('^');
  } else if (e.key === 'p' && e.ctrlKey) {
    e.preventDefault();
    appendNumber('π');
  }
});

// Theme & History Toggle
function toggleTheme() {
  document.body.classList.toggle('dark');
  document.querySelector('.calculator').classList.toggle('dark');
}

function toggleHistory() {
  historyPanel.style.display = historyPanel.style.display === 'block' ? 'none' : 'block';
}

// Initialize
updateDisplay();
renderHistory();