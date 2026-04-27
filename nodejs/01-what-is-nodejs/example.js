// ============================================================
// CHAPTER 1: WHAT IS NODE.JS
// Demonstrating the event loop, blocking vs non-blocking
// ============================================================

// --- 1. Basic Node.js — print Node and V8 version ---
console.log('Node.js version:', process.version);
console.log('Platform:', process.platform);
console.log('Architecture:', process.arch);

// --- 2. Synchronous (BLOCKING) — execution order is top-to-bottom ---
console.log('\n--- SYNCHRONOUS DEMO ---');
console.log('Step 1: Start');
console.log('Step 2: Middle');
console.log('Step 3: End');
// Output: 1 → 2 → 3 (in order, blocking)

// --- 3. Asynchronous (NON-BLOCKING) — setTimeout pushes to event queue ---
console.log('\n--- ASYNC DEMO (Event Loop) ---');
console.log('1. Synchronous: Start');

setTimeout(() => {
    console.log('3. Async: setTimeout fires after 0ms (but goes to event queue)');
}, 0);

console.log('2. Synchronous: End');
// Output: 1 → 2 → 3 (sync finishes before async callback fires!)

// --- 4. Multiple timers — shows event loop scheduling ---
console.log('\n--- MULTIPLE TIMERS ---');
setTimeout(() => console.log('Timer 1: 100ms'), 100);
setTimeout(() => console.log('Timer 2: 50ms'),  50);
setTimeout(() => console.log('Timer 3: 0ms'),   0);
console.log('Synchronous runs first!');
// Output: Sync → Timer 3 (0ms) → Timer 2 (50ms) → Timer 1 (100ms)

// --- 5. process.env — access environment variables ---
console.log('\n--- PROCESS INFO ---');
console.log('NODE_ENV:', process.env.NODE_ENV || 'not set');
console.log('Working directory:', process.cwd());
console.log('Script file:', __filename);
console.log('Script folder:', __dirname);

// --- 6. process.argv — command line arguments ---
// Run: node example.js hello world
console.log('\n--- COMMAND LINE ARGS ---');
console.log('All args:', process.argv);
// process.argv[0] = path to node
// process.argv[1] = path to this script
// process.argv[2+] = your custom args

// --- 7. Simulating Node's non-blocking nature ---
console.log('\n--- NON-BLOCKING SIMULATION ---');

function simulateDBQuery(callback) {
    console.log('DB: query sent, Node moves on...');
    setTimeout(() => {
        callback(null, [{ id: 1, name: 'Magesh' }]);
    }, 1000);
}

console.log('Before DB query');
simulateDBQuery((err, results) => {
    console.log('DB results received:', results);
});
console.log('After DB query (runs immediately, does not wait!)');
