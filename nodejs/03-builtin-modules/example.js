// ============================================================
// CHAPTER 3: BUILT-IN MODULES
// fs, path, os, events, crypto, url — no npm install needed!
// ============================================================

const path   = require('path');
const os     = require('os');
const events = require('events');
const crypto = require('crypto');
const { URL } = require('url');
const util   = require('util');

// --- 1. path module ---
console.log('=== PATH MODULE ===');
console.log('join:     ', path.join('/users', 'magesh', 'docs'));
console.log('basename: ', path.basename('/users/magesh/app.js'));
console.log('extname:  ', path.extname('server.js'));
console.log('dirname:  ', path.dirname('/users/magesh/app.js'));
console.log('resolve:  ', path.resolve('folder', 'file.txt'));
console.log('__filename:', __filename);
console.log('__dirname: ', __dirname);

// --- 2. os module ---
console.log('\n=== OS MODULE ===');
console.log('Platform:    ', os.platform());
console.log('Architecture:', os.arch());
console.log('Hostname:    ', os.hostname());
console.log('CPU cores:   ', os.cpus().length);
console.log('Total RAM:   ', (os.totalmem() / 1024 / 1024 / 1024).toFixed(2), 'GB');
console.log('Free RAM:    ', (os.freemem()  / 1024 / 1024 / 1024).toFixed(2), 'GB');
console.log('Home dir:    ', os.homedir());
console.log('Uptime:      ', Math.floor(os.uptime() / 60), 'minutes');

// --- 3. events — EventEmitter ---
console.log('\n=== EVENTS MODULE ===');
const EventEmitter = events.EventEmitter;
const myEmitter = new EventEmitter();

// Subscribe (listen for event)
myEmitter.on('greet', (name) => {
    console.log(`Hello, ${name}! Event received.`);
});

myEmitter.on('data', (payload) => {
    console.log('Data event received:', payload);
});

// Emit (fire the event)
myEmitter.emit('greet', 'Magesh');
myEmitter.emit('greet', 'Ravi');
myEmitter.emit('data', { id: 1, value: 'test' });

// One-time listener
myEmitter.once('startup', () => console.log('Server started! (fires once only)'));
myEmitter.emit('startup');
myEmitter.emit('startup'); // this one is ignored

// --- 4. crypto module ---
console.log('\n=== CRYPTO MODULE ===');

// SHA-256 hash
const hash = crypto.createHash('sha256').update('mypassword123').digest('hex');
console.log('SHA256 hash:', hash);

// MD5 (use for checksums only, NOT passwords)
const md5 = crypto.createHash('md5').update('hello').digest('hex');
console.log('MD5 hash:   ', md5);

// Random token (for session tokens, password reset links)
const token = crypto.randomBytes(16).toString('hex');
console.log('Random token:', token);  // 32-char hex string

// --- 5. URL module ---
console.log('\n=== URL MODULE ===');
const myUrl = new URL('https://api.example.com/users?page=2&limit=10&sort=name');
console.log('Full URL:   ', myUrl.href);
console.log('Protocol:   ', myUrl.protocol);
console.log('Hostname:   ', myUrl.hostname);
console.log('Pathname:   ', myUrl.pathname);
console.log('page param: ', myUrl.searchParams.get('page'));
console.log('limit param:', myUrl.searchParams.get('limit'));
console.log('sort param: ', myUrl.searchParams.get('sort'));

// --- 6. util.promisify ---
console.log('\n=== UTIL MODULE ===');
const fs = require('fs');
const readFile = util.promisify(fs.readFile);

// Now we can use async/await with a callback-based function
async function readCurrentFile() {
    try {
        const content = await readFile(__filename, 'utf8');
        console.log('File lines:', content.split('\n').length);
    } catch (err) {
        console.error('Error reading file:', err.message);
    }
}

readCurrentFile();
