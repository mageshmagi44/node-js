// ============================================================
// CHAPTER 10: ASYNC / PROMISES
// Callbacks → Promises → async/await
// Run: node example.js
// ============================================================

// Simulate async operations (like DB calls or API calls)
function simulateDelay(ms, value, shouldFail = false) {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            if (shouldFail) reject(new Error(`Operation failed for: ${value}`));
            else resolve(value);
        }, ms);
    });
}

// ============================================================
// STAGE 1 — CALLBACKS
// ============================================================
console.log('=== STAGE 1: CALLBACKS ===');

function getUser_callback(id, callback) {
    setTimeout(() => callback(null, { id, name: 'Magesh' }), 100);
}

function getPosts_callback(userId, callback) {
    setTimeout(() => callback(null, ['Post 1', 'Post 2']), 100);
}

getUser_callback(1, (err, user) => {
    if (err) return console.error(err);
    console.log('Callback - User:', user.name);

    getPosts_callback(user.id, (err, posts) => {
        if (err) return console.error(err);
        console.log('Callback - Posts:', posts);
        // More nesting = callback hell...
    });
});

// ============================================================
// STAGE 2 — PROMISES
// ============================================================
async function stage2() {
    console.log('\n=== STAGE 2: PROMISES ===');

    // Basic promise chain
    simulateDelay(100, 'Hello Promise!')
        .then(result => {
            console.log('Promise resolved:', result);
            return simulateDelay(100, 'Chained result');
        })
        .then(result => console.log('Chained:', result))
        .catch(err => console.error('Error:', err.message));
}
stage2();

// ============================================================
// STAGE 3 — async/await (MODERN WAY)
// ============================================================
async function stage3() {
    console.log('\n=== STAGE 3: ASYNC/AWAIT ===');

    // Sequential — one waits for the other
    const user  = await simulateDelay(100, { id: 1, name: 'Magesh' });
    const posts = await simulateDelay(100, ['Post 1', 'Post 2']);
    console.log('User:', user.name);
    console.log('Posts:', posts);
}

// ============================================================
// PARALLEL vs SEQUENTIAL — PERFORMANCE
// ============================================================
async function parallelDemo() {
    console.log('\n=== PARALLEL vs SEQUENTIAL ===');

    // Sequential (SLOW — waits for each)
    const start1 = Date.now();
    await simulateDelay(200, 'user');
    await simulateDelay(300, 'posts');
    await simulateDelay(150, 'friends');
    console.log(`Sequential: ${Date.now() - start1}ms (≈650ms)`);

    // Parallel (FAST — all run at once)
    const start2 = Date.now();
    const [user, posts, friends] = await Promise.all([
        simulateDelay(200, 'user'),
        simulateDelay(300, 'posts'),
        simulateDelay(150, 'friends'),
    ]);
    console.log(`Parallel:   ${Date.now() - start2}ms (≈300ms) — much faster!`);
    console.log('Results:', user, posts, friends);
}

// ============================================================
// ERROR HANDLING
// ============================================================
async function errorHandlingDemo() {
    console.log('\n=== ERROR HANDLING ===');

    // try/catch for async errors
    try {
        const result = await simulateDelay(100, null, true); // will fail!
        console.log('This never prints');
    } catch (err) {
        console.log('Caught error:', err.message);
    }

    // Promise.allSettled — get ALL results even if some fail
    const results = await Promise.allSettled([
        simulateDelay(100, 'success 1'),
        simulateDelay(100, null, true),   // fails
        simulateDelay(100, 'success 3'),
    ]);

    results.forEach((result, i) => {
        if (result.status === 'fulfilled') {
            console.log(`Promise ${i + 1} ✅:`, result.value);
        } else {
            console.log(`Promise ${i + 1} ❌:`, result.reason.message);
        }
    });
}

// ============================================================
// Promise.race — first one wins
// ============================================================
async function raceDemo() {
    console.log('\n=== PROMISE.RACE ===');

    const winner = await Promise.race([
        simulateDelay(300, 'Server 1'),
        simulateDelay(100, 'Server 2'),  // this wins (fastest)
        simulateDelay(200, 'Server 3'),
    ]);
    console.log('Race winner:', winner);  // Server 2
}

// Run all demos in sequence
async function main() {
    await stage3();
    await parallelDemo();
    await errorHandlingDemo();
    await raceDemo();
    console.log('\n✅ All async demos complete!');
}

main().catch(console.error);
