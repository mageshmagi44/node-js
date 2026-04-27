// ============================================================
// math.js — A module that exports math utilities
// ============================================================

function add(a, b) {
    return a + b;
}

function subtract(a, b) {
    return a - b;
}

function multiply(a, b) {
    return a * b;
}

function divide(a, b) {
    if (b === 0) throw new Error('Cannot divide by zero');
    return a / b;
}

const PI = 3.14159265;

function circleArea(radius) {
    return PI * radius * radius;
}

// Export everything as an object
module.exports = { add, subtract, multiply, divide, PI, circleArea };
