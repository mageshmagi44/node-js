// ============================================================
// CHAPTER 4: FILE SYSTEM (fs module)
// Read, write, append, delete files and folders
// ============================================================

const fs   = require('fs/promises');  // promise-based (modern)
const fsSync = require('fs');         // sync version
const path = require('path');

// Helper to pause between demos
const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

async function runDemo() {

    // --- 1. Write a file (creates or overwrites) ---
    console.log('=== 1. WRITE FILE ===');
    await fs.writeFile('demo.txt', 'Hello from Node.js!\nThis is line 2.\nThis is line 3.');
    console.log('demo.txt created ✅');

    // --- 2. Read a file ---
    console.log('\n=== 2. READ FILE ===');
    const content = await fs.readFile('demo.txt', 'utf8');
    console.log('File content:\n', content);

    // --- 3. Append to a file ---
    console.log('\n=== 3. APPEND TO FILE ===');
    await fs.appendFile('demo.txt', '\nThis line was appended!');
    const updated = await fs.readFile('demo.txt', 'utf8');
    console.log('After append:\n', updated);

    // --- 4. Write JSON data ---
    console.log('\n=== 4. WRITE JSON ===');
    const users = [
        { id: 1, name: 'Magesh', email: 'magesh@example.com' },
        { id: 2, name: 'Ravi',   email: 'ravi@example.com' },
        { id: 3, name: 'Priya',  email: 'priya@example.com' },
    ];
    await fs.writeFile('users.json', JSON.stringify(users, null, 2));
    console.log('users.json written ✅');

    // --- 5. Read JSON data ---
    console.log('\n=== 5. READ JSON ===');
    const raw = await fs.readFile('users.json', 'utf8');
    const parsedUsers = JSON.parse(raw);
    console.log('Users from file:');
    parsedUsers.forEach(u => console.log(` - ${u.name}: ${u.email}`));

    // --- 6. Get file stats (size, dates) ---
    console.log('\n=== 6. FILE STATS ===');
    const stats = await fs.stat('users.json');
    console.log('Size:          ', stats.size, 'bytes');
    console.log('Is file:       ', stats.isFile());
    console.log('Is directory:  ', stats.isDirectory());
    console.log('Last modified: ', stats.mtime.toLocaleString());

    // --- 7. Create a directory ---
    console.log('\n=== 7. CREATE DIRECTORY ===');
    await fs.mkdir('logs', { recursive: true }); // recursive: won't fail if exists
    console.log('logs/ directory created ✅');

    // --- 8. Write a log file ---
    console.log('\n=== 8. WRITE LOG ===');
    const logEntry = `[${new Date().toISOString()}] Server started\n`;
    await fs.appendFile(path.join('logs', 'app.log'), logEntry);
    console.log('Log entry written ✅');

    // --- 9. List directory contents ---
    console.log('\n=== 9. READ DIRECTORY ===');
    const files = await fs.readdir('./');
    console.log('Files in current folder:', files);

    // --- 10. Check if file exists ---
    console.log('\n=== 10. CHECK FILE EXISTS ===');
    async function exists(filepath) {
        try { await fs.access(filepath); return true; }
        catch { return false; }
    }
    console.log('demo.txt exists?  ', await exists('demo.txt'));
    console.log('ghost.txt exists? ', await exists('ghost.txt'));

    // --- 11. Rename a file ---
    console.log('\n=== 11. RENAME FILE ===');
    await fs.rename('demo.txt', 'demo-renamed.txt');
    console.log('demo.txt renamed to demo-renamed.txt ✅');

    // --- 12. Delete files (cleanup) ---
    console.log('\n=== 12. DELETE FILES ===');
    await fs.unlink('demo-renamed.txt');
    await fs.unlink('users.json');
    await fs.unlink(path.join('logs', 'app.log'));
    await fs.rmdir('logs');
    console.log('Cleanup done — all demo files deleted ✅');
}

runDemo().catch(console.error);
