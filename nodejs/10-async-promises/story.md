# Chapter 10: Async / Promises — "Taming Asynchronous Code"

## The Story

The evolution of async code in JavaScript is like the evolution of sending messages:

1. **Callbacks** = Sending a letter. You write it, send it, and wait. While waiting, you forget what context you were in. And if you need to send 5 letters in sequence, it's chaos — "letter inside letter inside letter" (Callback Hell).

2. **Promises** = Sending an email. You get a `Promise` — an IOU that says "I'll deliver the result later." You can `.then()` chain them cleanly.

3. **async/await** = Making a phone call. Clean, reads like normal code, top-to-bottom, no nesting. This is the modern way.

---

## Stage 1 — Callbacks (Old Way)

```javascript
// Read file → parse JSON → find user → update → save
// Each step depends on the previous result

fs.readFile('users.json', 'utf8', (err, data) => {
    if (err) return handleError(err);
    
    const users = JSON.parse(data);
    const user = users.find(u => u.id === 1);
    
    user.name = 'Updated';
    
    fs.writeFile('users.json', JSON.stringify(users), (err) => {
        if (err) return handleError(err);
        
        db.save(user, (err, result) => {
            if (err) return handleError(err);
            
            sendEmail(result, (err) => {
                // This is CALLBACK HELL — 4 levels deep!
            });
        });
    });
});
```

This "pyramid of doom" is hard to read, hard to debug, and error handling is a nightmare.

---

## Stage 2 — Promises

```javascript
// A Promise represents a future value
const promise = new Promise((resolve, reject) => {
    setTimeout(() => {
        resolve('Data loaded!');   // success
        // reject(new Error('Failed!')); // failure
    }, 1000);
});

promise
    .then(data => console.log(data))       // handles success
    .catch(err => console.error(err));     // handles error
```

Promises can be chained:
```javascript
fetchUser(1)
    .then(user => fetchUserPosts(user.id))
    .then(posts => filterPublicPosts(posts))
    .then(publicPosts => res.json(publicPosts))
    .catch(err => res.status(500).json({ error: err.message }));
```

---

## Stage 3 — async/await (Modern — Use This!)

```javascript
async function getUserPosts(userId) {
    try {
        const user  = await fetchUser(userId);
        const posts = await fetchUserPosts(user.id);
        const publicPosts = await filterPublicPosts(posts);
        return publicPosts;
    } catch (err) {
        throw new Error(`Failed to get posts: ${err.message}`);
    }
}
```

SAME logic as the promise chain above, but reads like synchronous code. Much cleaner!

---

## Parallel vs Sequential — Performance Matters

```javascript
// SEQUENTIAL (slow) — each awaits the previous
const user    = await getUser(1);     // 500ms
const posts   = await getPosts(1);    // 300ms
const friends = await getFriends(1);  // 200ms
// Total: 1000ms (waits for each to finish)

// PARALLEL (fast) — all start at the same time
const [user, posts, friends] = await Promise.all([
    getUser(1),      // starts immediately
    getPosts(1),     // starts immediately
    getFriends(1),   // starts immediately
]);
// Total: 500ms (longest one wins)
```

Use `Promise.all()` when operations are INDEPENDENT.

---

## Common Async Patterns

### Promise.all — all must succeed
```javascript
const results = await Promise.all([fetch1(), fetch2(), fetch3()]);
// If ANY fails → throws immediately
```

### Promise.allSettled — get all results regardless of success/failure
```javascript
const results = await Promise.allSettled([fetch1(), fetch2(), fetch3()]);
results.forEach(r => {
    if (r.status === 'fulfilled') console.log('Success:', r.value);
    else console.log('Failed:', r.reason);
});
```

### Promise.race — first one wins
```javascript
const result = await Promise.race([
    fetchFromServer1(),
    fetchFromServer2(),
    fetchFromServer3()
]);
// Returns whichever resolves first
```

---

## Async in Express Routes

```javascript
// ❌ BAD — unhandled promise rejection crashes the server
app.get('/users/:id', async (req, res) => {
    const user = await User.findById(req.params.id); // if throws, server crashes!
    res.json(user);
});

// ✅ GOOD — always wrap in try/catch
app.get('/users/:id', async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) return res.status(404).json({ error: 'Not found' });
        res.json(user);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});
```

---

## Key Takeaway

Always use `async/await` in modern Node.js. It reads like synchronous code while being fully non-blocking. Use `try/catch` for error handling. Use `Promise.all()` when operations are independent (runs them in parallel for better performance). Never forget: forgetting `await` is one of the most common bugs in Node.js!
