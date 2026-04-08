// Calculator state
const screenEl = document.getElementById('screen');
const historyEl = document.getElementById('historyList');
const lowHistoryEl = document.getElementById('calcHistory');
const themeToggle = document.getElementById('themeToggle');

let expression = '';
let computedValue = 0;
let calculatorHistory = [];

// Allowed keys for keyboard support
const allowedKeys = new Set(['0','1','2','3','4','5','6','7','8','9','.','+','-','*','/','%']);

// Update display on screen and history line
function updateDisplay() {
  screenEl.textContent = expression || '0';
  lowHistoryEl.textContent = expression ? computedValue : '';
}

// Clean expression for evaluation and prevent invalid inputs
function sanitizeExpression (input) {
  // remove any unwanted characters
  return input.replace(/[^0-9.+\-*/()%]/g, '');
}

// Attempt to evaluate expression, keep from crash on invalid syntax
function evaluateExpression() {
  if (!expression) {
    computedValue = '';
    return;
  }

  const safe = sanitizeExpression(expression);

  try {
    // prevent division by zero explicitly
    if (/\/\s*0+(?:\D|$)/.test(safe) ) {
      computedValue = 'Error: ÷0';
      return;
    }

    let result = Function(`"use strict"; return (${safe})`)();
    if (Number.isFinite(result)) {
      result = Math.round((result + Number.EPSILON) * 1000000000) / 1000000000;
      computedValue = result;
    } else {
      computedValue = 'Error';
    }
  } catch (err) {
    computedValue = 'Error';
  }
}

// numeric or operator button clicked
function appendInput(value) {
  if (expression.length > 50) { return; }

  // Prevent repeated operators and invalid start char
  const lastChar = expression.slice(-1);
  if (['+','-','*','/','%'].includes(value)) {
    if (expression === '' && value !== '-') {
      return;
    }
    if (['+','-','*','/','%'].includes(lastChar)) {
      expression = expression.slice(0, -1) + value;
      evaluateExpression();
      updateDisplay();
      return;
    }
  }

  if (value === '.') {
    const parts = expression.split(/[+\-*/%]/);
    if (parts[parts.length - 1].includes('.')) {
      return; // prevent multi decimals in one number
    }
    if (expression === '' || ['+','-','*','/','%'].includes(lastChar)) {
      expression += '0';
    }
  }

  expression += value;
  evaluateExpression();
  updateDisplay();
}

function clearAll() {
  expression = '';
  computedValue = 0;
  updateDisplay();
}

function calculateFinal() {
  evaluateExpression();

  if (typeof computedValue === 'number') {
    const entry = `${expression} = ${computedValue}`;
    calculatorHistory.unshift(entry);

    if (calculatorHistory.length > 10) calculatorHistory.pop();

    historyEl.innerHTML = calculatorHistory
      .map(item => `<li>${item}</li>`)
      .join('');

    expression = String(computedValue);
    updateDisplay();
  } else {
    screenEl.textContent = computedValue;
    expression = '';
  }
}

// Attach events to buttons
document.querySelectorAll('.btn').forEach(button => {
  button.addEventListener('click', () => {
    const value = button.dataset.value;

    if (button.id === 'clear') {
      clearAll();
      return;
    }

    if (button.id === 'equals') {
      calculateFinal();
      return;
    }

    if (value) appendInput(value);
  });
});

// Keyboard support
window.addEventListener('keydown', (event) => {
  if (event.ctrlKey || event.altKey || event.metaKey) return;

  const key = event.key;

  if (allowedKeys.has(key)) {
    event.preventDefault();
    appendInput(key);
    return;
  }

  if (key === 'Enter' || key === '=') {
    event.preventDefault();
    calculateFinal();
    return;
  }

  if (key === 'Backspace') {
    event.preventDefault();
    expression = expression.slice(0, -1);
    evaluateExpression();
    updateDisplay();
    return;
  }

  if (key.toLowerCase() === 'c') {
    event.preventDefault();
    clearAll();
  }
});

// Theme toggling
function loadTheme() {
  const saved = localStorage.getItem('calcTheme') || 'light';
  document.documentElement.setAttribute('data-theme', saved);
  themeToggle.textContent = saved === 'dark' ? '🌙' : '☀️';
}

function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme') || 'light';
  const next = current === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem('calcTheme', next);
  themeToggle.textContent = next === 'dark' ? '🌙' : '☀️';
}

themeToggle.addEventListener('click', toggleTheme);

// Initialize app
clearAll();
loadTheme();
