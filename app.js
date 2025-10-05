document.addEventListener('DOMContentLoaded', function() {
  const display = document.getElementById('display');
  const history = document.getElementById('history');
  const historyList = document.getElementById('history-list');
  let currentInput = '0';
  let previousInput = '';
  let operator = null;
  let waitingForNewInput = false;
  let calculationHistory = [];

  // Update display
  function updateDisplay() {
    display.value = currentInput;
    history.textContent = previousInput + (operator ? ' ' + operator : '');
  }

  // Add to calculation history
  function addToHistory(calculation) {
    calculationHistory.unshift(calculation);
    if (calculationHistory.length > 5) {
      calculationHistory.pop();
    }
    
    historyList.innerHTML = '';
    calculationHistory.forEach(item => {
      const historyItem = document.createElement('div');
      historyItem.className = 'history-item';
      historyItem.textContent = item;
      historyList.appendChild(historyItem);
    });
  }

  // Input number
  function inputNumber(num) {
    if (waitingForNewInput) {
      currentInput = num;
      waitingForNewInput = false;
    } else {
      currentInput = currentInput === '0' ? num : currentInput + num;
    }
    updateDisplay();
  }

  // Input decimal
  function inputDecimal() {
    if (waitingForNewInput) {
      currentInput = '0.';
      waitingForNewInput = false;
    } else if (!currentInput.includes('.')) {
      currentInput += '.';
    }
    updateDisplay();
  }

  // Handle operators
  function handleOperator(nextOperator) {
    const inputValue = parseFloat(currentInput);
    
    if (operator && waitingForNewInput) {
      operator = nextOperator;
      updateDisplay();
      return;
    }
    
    if (previousInput === '') {
      previousInput = currentInput;
    } else if (operator) {
      const result = calculate(parseFloat(previousInput), inputValue, operator);
      currentInput = `${parseFloat(result.toFixed(7))}`;
      previousInput = currentInput;
    }
    
    waitingForNewInput = true;
    operator = nextOperator;
    updateDisplay();
  }

  // Perform calculation
  function calculate(firstNum, secondNum, operator) {
    switch(operator) {
      case '+':
        return firstNum + secondNum;
      case '-':
        return firstNum - secondNum;
      case '*':
        return firstNum * secondNum;
      case '/':
        if (secondNum === 0) {
          return 'Error';
        }
        return firstNum / secondNum;
      default:
        return secondNum;
    }
  }

  // Handle special functions
  function handleFunction(func) {
    const inputValue = parseFloat(currentInput);
    let result;
    
    switch(func) {
      case '√':
        if (inputValue < 0) {
          currentInput = 'Error';
        } else {
          result = Math.sqrt(inputValue);
          currentInput = `${parseFloat(result.toFixed(7))}`;
          addToHistory(`√${inputValue} = ${currentInput}`);
        }
        break;
      case 'x²':
        result = Math.pow(inputValue, 2);
        currentInput = `${parseFloat(result.toFixed(7))}`;
        addToHistory(`${inputValue}² = ${currentInput}`);
        break;
      case 'π':
        currentInput = Math.PI.toString();
        break;
      case 'sin':
        result = Math.sin(inputValue * Math.PI / 180);
        currentInput = `${parseFloat(result.toFixed(7))}`;
        addToHistory(`sin(${inputValue}°) = ${currentInput}`);
        break;
      case 'cos':
        result = Math.cos(inputValue * Math.PI / 180);
        currentInput = `${parseFloat(result.toFixed(7))}`;
        addToHistory(`cos(${inputValue}°) = ${currentInput}`);
        break;
      case 'tan':
        result = Math.tan(inputValue * Math.PI / 180);
        currentInput = `${parseFloat(result.toFixed(7))}`;
        addToHistory(`tan(${inputValue}°) = ${currentInput}`);
        break;
      case 'log':
        if (inputValue <= 0) {
          currentInput = 'Error';
        } else {
          result = Math.log10(inputValue);
          currentInput = `${parseFloat(result.toFixed(7))}`;
          addToHistory(`log(${inputValue}) = ${currentInput}`);
        }
        break;
      case '(':
      case ')':
        currentInput += func;
        waitingForNewInput = false;
        break;
    }
    
    updateDisplay();
    waitingForNewInput = true;
  }

  // Reset calculator
  function resetCalculator() {
    currentInput = '0';
    previousInput = '';
    operator = null;
    waitingForNewInput = false;
    updateDisplay();
  }

  // Delete last character
  function deleteLast() {
    if (currentInput.length > 1) {
      currentInput = currentInput.slice(0, -1);
    } else {
      currentInput = '0';
    }
    updateDisplay();
  }

  // Perform calculation when equals is pressed
  function performCalculation() {
    if (operator && previousInput !== '') {
      const inputValue = parseFloat(currentInput);
      const prevValue = parseFloat(previousInput);
      const result = calculate(prevValue, inputValue, operator);
      
      if (result === 'Error') {
        currentInput = 'Error';
      } else {
        const calculationString = `${prevValue} ${operator} ${inputValue} = ${result}`;
        addToHistory(calculationString);
        currentInput = `${parseFloat(result.toFixed(7))}`;
      }
      
      previousInput = '';
      operator = null;
      waitingForNewInput = true;
      updateDisplay();
    }
  }

  // Handle button clicks
  document.querySelector('.buttons').addEventListener('click', function(event) {
    if (!event.target.matches('button')) return;
    
    const button = event.target;
    
    if (button.classList.contains('number')) {
      inputNumber(button.textContent);
    } else if (button.classList.contains('operator')) {
      handleOperator(button.textContent);
    } else if (button.textContent === '.') {
      inputDecimal();
    } else if (button.classList.contains('equal')) {
      performCalculation();
    } else if (button.classList.contains('clear')) {
      resetCalculator();
    } else if (button.classList.contains('del')) {
      deleteLast();
    } else if (button.classList.contains('function')) {
      handleFunction(button.textContent);
    }
  });

  // Keyboard support
  document.addEventListener('keydown', function(event) {
    const key = event.key;
    
    if (/[0-9]/.test(key)) {
      inputNumber(key);
    } else if (key === '.') {
      inputDecimal();
    } else if (['+', '-', '*', '/'].includes(key)) {
      handleOperator(key);
    } else if (key === 'Enter' || key === '=') {
      performCalculation();
    } else if (key === 'Escape' || key === 'Delete') {
      resetCalculator();
    } else if (key === 'Backspace') {
      deleteLast();
    } else if (key === 'p' || key === 'P') {
      handleFunction('π');
    }
  });

  // Initialize display
  updateDisplay();
});
