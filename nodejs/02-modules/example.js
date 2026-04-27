// ============================================================
// CHAPTER 2: MODULES
// require() to import, module.exports to export
// ============================================================

// --- 1. Import your own local modules ---
const math = require('./math');       // object with functions
const greet = require('./greeter');   // single function

// --- 2. Use exported functions ---
console.log('--- MATH MODULE ---');
console.log('add(5, 3):', math.add(5, 3));           // 8
console.log('subtract(10, 4):', math.subtract(10, 4)); // 6
console.log('multiply(6, 7):', math.multiply(6, 7));   // 42
console.log('divide(20, 4):', math.divide(20, 4));     // 5
console.log('PI:', math.PI);                           // 3.14159265
console.log('circleArea(5):', math.circleArea(5).toFixed(2)); // 78.54

console.log('\n--- GREETER MODULE ---');
console.log(greet('Magesh'));           // Hello, Magesh! Welcome to Node.js.
console.log(greet('Magesh', 'Mr.'));    // Hello, Mr. Magesh! Welcome to Node.js.

// --- 3. Destructuring imports (clean syntax) ---
const { add, multiply, PI } = require('./math');
console.log('\n--- DESTRUCTURED IMPORT ---');
console.log('add(100, 200):', add(100, 200));       // 300
console.log('multiply(9, 9):', multiply(9, 9));     // 81
console.log('PI constant:', PI);                    // 3.14159265

// --- 4. Built-in Node modules ---
const os = require('os');
const path = require('path');

console.log('\n--- BUILT-IN MODULES ---');
console.log('Hostname:', os.hostname());
console.log('Platform:', os.platform());
console.log('CPU cores:', os.cpus().length);
console.log('Free memory (MB):', Math.round(os.freemem() / 1024 / 1024));

console.log('\n--- PATH MODULE ---');
console.log('Current file:', __filename);
console.log('File directory:', __dirname);
console.log('Basename:', path.basename(__filename));
console.log('Extension:', path.extname(__filename));
console.log('Join paths:', path.join(__dirname, 'subfolder', 'file.txt'));

// --- 5. Module caching demo ---
console.log('\n--- MODULE CACHING ---');
const m1 = require('./math');
const m2 = require('./math');
console.log('Same cached object?', m1 === m2);  // true — Node caches modules
