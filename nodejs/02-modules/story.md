# Chapter 2: Modules — "Splitting Code Into Reusable Files"

## The Story

Imagine building a huge LEGO structure. If you dump ALL the bricks in one pile, it's chaos. Instead, you organize them: "all wheels here, all windows there, all doors over there." When you need a wheel, you go to the wheel box.

Node.js modules work the same way. Instead of writing 10,000 lines in one file, you split code into focused files — and when you need something, you `require()` it.

---

## CommonJS Modules (Node's default system)

Node.js uses **CommonJS** module system:
- `module.exports` — to EXPORT from a file
- `require()` — to IMPORT into a file

```javascript
// math.js — the module (exporting)
function add(a, b) { return a + b; }
function subtract(a, b) { return a - b; }

module.exports = { add, subtract };

// app.js — the consumer (importing)
const math = require('./math');

console.log(math.add(5, 3));      // 8
console.log(math.subtract(10, 4)); // 6
```

---

## Three Ways to Export

### 1. Export an object
```javascript
module.exports = {
    add: (a, b) => a + b,
    multiply: (a, b) => a * b,
};
```

### 2. Export a single function or class
```javascript
module.exports = function greet(name) {
    return `Hello, ${name}!`;
};
```

### 3. Export individual properties
```javascript
module.exports.PI = 3.14159;
module.exports.circleArea = (r) => 3.14159 * r * r;
```

---

## require() Paths

```javascript
// Local file (your own code)
const utils = require('./utils');        // same folder
const db = require('../config/db');      // parent folder

// Built-in Node module (no path needed)
const fs = require('fs');
const path = require('path');
const os = require('os');

// NPM package (installed via npm install)
const express = require('express');
const mongoose = require('mongoose');
```

---

## Module Caching — An Important Detail

```javascript
// Node caches modules after first require()
const a = require('./myModule');  // loads and caches
const b = require('./myModule');  // returns cached version (NOT loaded again)

// a === b is true — same object in memory
```

This means: modifying the exported object from one `require()` affects all others.

---

## ES Modules (Modern Syntax) — `import`/`export`

Node.js also supports modern ES module syntax (use `.mjs` or `"type": "module"` in package.json):

```javascript
// math.mjs
export function add(a, b) { return a + b; }
export const PI = 3.14159;
export default function multiply(a, b) { return a * b; }

// app.mjs
import multiply, { add, PI } from './math.mjs';

console.log(add(2, 3));   // 5
console.log(PI);           // 3.14159
console.log(multiply(4, 5)); // 20
```

---

## CommonJS vs ES Modules

| Feature | CommonJS (`require`) | ES Modules (`import`) |
|---------|---------------------|----------------------|
| Syntax | `require()` / `module.exports` | `import` / `export` |
| Loading | Synchronous | Asynchronous |
| Default in Node | Yes (`.js` files) | Needs config |
| Used in | Node.js backends | Modern frontend + Node |
| Dynamic imports | ✅ Easy | `import()` function |

**For backend Node.js — use CommonJS (`require`). It's simpler and more widely supported.**

---

## Key Takeaway

Modules are how you organize Node.js code. Each file is its own module. You decide what to expose with `module.exports` and what to consume with `require()`. This is the foundation of every Node.js project — every library, every package you install is a module.
