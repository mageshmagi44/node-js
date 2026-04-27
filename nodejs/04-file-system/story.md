# Chapter 4: File System — "Node.js Reads and Writes Files"

## The Story

Imagine you're a warehouse manager. Your job is to:
1. **Read** existing inventory lists (readFile)
2. **Write** new inventory reports (writeFile)
3. **Append** new items to existing lists (appendFile)
4. **Delete** old records (unlink)
5. **Create** new sections in the warehouse (mkdir)

Node's `fs` module is your complete file management system. It handles ALL of this.

---

## Two Ways to Use `fs`

### 1. Callbacks (Traditional — non-blocking)
```javascript
fs.readFile('data.txt', 'utf8', (err, data) => {
    if (err) throw err;
    console.log(data);
});
```

### 2. Promises (Modern — use with async/await)
```javascript
const fs = require('fs').promises;  // OR: require('fs/promises')

async function read() {
    const data = await fs.readFile('data.txt', 'utf8');
    console.log(data);
}
```

**Always prefer the Promises version in modern Node.js code.**

---

## Core fs Operations

### Read a File
```javascript
const fs = require('fs/promises');

async function readFile() {
    const content = await fs.readFile('users.txt', 'utf8');
    console.log(content);
}
```

### Write a File (creates or overwrites)
```javascript
async function writeFile() {
    await fs.writeFile('output.txt', 'Hello, Node.js!');
    console.log('File created/overwritten');
}
```

### Append to a File (adds to end, doesn't overwrite)
```javascript
async function appendToFile() {
    await fs.appendFile('log.txt', `[${new Date().toISOString()}] User logged in\n`);
    console.log('Log appended');
}
```

### Delete a File
```javascript
async function deleteFile() {
    await fs.unlink('temp.txt');
    console.log('File deleted');
}
```

### Check if File Exists
```javascript
async function fileExists(filePath) {
    try {
        await fs.access(filePath);
        return true;
    } catch {
        return false;
    }
}
```

---

## Working with Directories

```javascript
// Create folder
await fs.mkdir('logs', { recursive: true }); // recursive: won't fail if exists

// Read folder contents
const files = await fs.readdir('./');
console.log(files);  // array of file/folder names

// Get file info (size, type, date)
const stats = await fs.stat('app.js');
console.log(stats.size);         // bytes
console.log(stats.isFile());     // true
console.log(stats.isDirectory()); // false
console.log(stats.mtime);        // last modified time
```

---

## Real World Example — Simple Logger

```javascript
const fs = require('fs/promises');
const path = require('path');

async function log(level, message) {
    const timestamp = new Date().toISOString();
    const logEntry = `[${timestamp}] [${level.toUpperCase()}] ${message}\n`;
    const logFile = path.join(__dirname, 'app.log');
    
    await fs.appendFile(logFile, logEntry);
}

// Usage
await log('info',  'Server started on port 3000');
await log('warn',  'High memory usage detected');
await log('error', 'Database connection failed');
```

---

## Sync vs Async — When to Use Each

```javascript
// Sync (BLOCKING) — only use at startup/config loading
const config = require('fs').readFileSync('config.json', 'utf8');
const settings = JSON.parse(config);

// Async (NON-BLOCKING) — always use for runtime operations
const data = await fs.readFile('user-data.json', 'utf8');
```

---

## Key Takeaway

The `fs` module is your file system Swiss Army knife. In modern Node.js, always use `require('fs/promises')` for async/await support. The most common operations are `readFile`, `writeFile`, `appendFile`, `unlink`, `mkdir`, and `readdir`. Master these and you can build log systems, file upload handlers, config loaders, and data pipelines.
