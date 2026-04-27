# Chapter 3: Built-in Modules — "Node's Free Toolbox"

## The Story

When you buy a professional toolkit, it comes with built-in tools — screwdrivers, hammers, pliers — ready to use. You don't buy these separately; they came with the kit.

Node.js ships with a FREE toolbox of built-in modules. No `npm install` needed. You just `require()` them and start using:

- `fs` — work with files
- `path` — work with file paths
- `os` — get info about the operating system
- `http` — create web servers
- `events` — emit and listen to events
- `crypto` — hashing and encryption
- `url` — parse URLs
- `util` — utility helpers

---

## `fs` — File System

```javascript
const fs = require('fs');

// Read a file
fs.readFile('data.txt', 'utf8', (err, content) => {
    console.log(content);
});

// Write a file
fs.writeFile('output.txt', 'Hello Node!', (err) => {
    console.log('File written!');
});
```

*(Covered in depth in Chapter 4)*

---

## `path` — Cross-Platform File Paths

```javascript
const path = require('path');

path.join('/users', 'magesh', 'docs')  // /users/magesh/docs
path.basename('/users/magesh/app.js')  // 'app.js'
path.extname('server.js')              // '.js'
path.dirname('/users/magesh/app.js')   // '/users/magesh'
path.resolve('folder', 'file.txt')     // absolute path
```

**Why use `path.join()` instead of string concatenation?**
Because Windows uses `\` and Linux/Mac uses `/`. `path.join()` handles this automatically.

---

## `os` — Operating System Info

```javascript
const os = require('os');

os.platform()   // 'win32', 'linux', 'darwin'
os.arch()       // 'x64', 'arm64'
os.hostname()   // 'DESKTOP-MAGESH'
os.cpus()       // array of CPU info
os.freemem()    // free memory in bytes
os.totalmem()   // total memory in bytes
os.homedir()    // '/home/magesh' or 'C:\\Users\\magesh'
os.uptime()     // seconds since last reboot
```

---

## `events` — EventEmitter (Node's pub/sub system)

```javascript
const EventEmitter = require('events');

const emitter = new EventEmitter();

// Subscribe to an event
emitter.on('userLoggedIn', (user) => {
    console.log(`${user.name} just logged in!`);
});

// Emit (trigger) the event
emitter.emit('userLoggedIn', { name: 'Magesh', id: 1 });
// → "Magesh just logged in!"
```

Almost everything in Node.js is built on EventEmitter — `http`, `fs`, `streams` all emit events.

---

## `crypto` — Hashing and Encryption

```javascript
const crypto = require('crypto');

// SHA256 hash (used for password hashing, file checksums)
const hash = crypto.createHash('sha256').update('mypassword').digest('hex');
console.log(hash); // a fixed-length hex string

// Random bytes (for tokens, salts)
const token = crypto.randomBytes(32).toString('hex');
console.log(token); // random 64-char hex string
```

---

## `url` — Parse and Build URLs

```javascript
const { URL } = require('url');

const myUrl = new URL('https://api.example.com/users?page=1&limit=10');

console.log(myUrl.hostname);              // api.example.com
console.log(myUrl.pathname);             // /users
console.log(myUrl.searchParams.get('page'));  // 1
console.log(myUrl.searchParams.get('limit')); // 10
```

---

## `util` — Promisify Callbacks

```javascript
const util = require('util');
const fs = require('fs');

// Convert callback-based fs.readFile to promise-based
const readFile = util.promisify(fs.readFile);

// Now you can use async/await!
async function loadFile() {
    const content = await readFile('data.txt', 'utf8');
    console.log(content);
}
```

---

## Key Takeaway

Built-in modules are Node's standard library — no installation needed. Master `fs`, `path`, `os`, `events`, `http`, `crypto`, and `url` and you can build powerful applications without any external dependencies. These modules are the foundation everything else (including Express) is built on.
