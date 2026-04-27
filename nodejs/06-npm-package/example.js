// ============================================================
// CHAPTER 6: NPM & package.json
// This file explains npm concepts with runnable code examples.
// No npm install needed for this file — uses built-in modules only.
// ============================================================

// --- 1. Reading package.json programmatically ---
const fs   = require('fs');
const path = require('path');

console.log('=== READING package.json ===');

// package.json is just a JSON file — you can read it in code
const packageJsonPath = path.join(__dirname, 'package.json');

if (fs.existsSync(packageJsonPath)) {
    const pkg = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
    console.log('App name:    ', pkg.name);
    console.log('Version:     ', pkg.version);
    console.log('Description: ', pkg.description);
    console.log('Dependencies:', Object.keys(pkg.dependencies || {}).join(', ') || 'none');
    console.log('Dev deps:    ', Object.keys(pkg.devDependencies || {}).join(', ') || 'none');
} else {
    console.log('No package.json found. Run: npm init -y');
}

// --- 2. Access environment & runtime info ---
console.log('\n=== RUNTIME INFO ===');
console.log('Node version:', process.version);
console.log('npm version: run "npm --version" in terminal');
console.log('Working dir: ', process.cwd());

// --- 3. Demonstrate what npm install does conceptually ---
console.log('\n=== HOW npm install WORKS ===');
console.log(`
When you run: npm install express

1. npm reads package.json → sees "express" in dependencies
2. Downloads express + all ITS dependencies to node_modules/
3. Records exact version in package-lock.json

node_modules/
├── express/
│   ├── index.js
│   └── package.json
├── body-parser/     (express depends on this)
├── cookie/          (express depends on this)
└── ...100+ more
`);

// --- 4. Semantic versioning demo ---
console.log('=== SEMANTIC VERSIONING ===');
const versions = [
    { spec: '^4.18.2', means: 'Accept 4.x.x but NOT 5.0.0' },
    { spec: '~4.18.2', means: 'Accept 4.18.x but NOT 4.19.0' },
    { spec: '4.18.2',  means: 'Exact version only' },
    { spec: '*',       means: 'Any version (dangerous!)' },
    { spec: '>=4.0.0', means: 'Version 4.0.0 or higher' },
];
versions.forEach(v => console.log(`  "${v.spec}" → ${v.means}`));

// --- 5. Common npm scripts patterns ---
console.log('\n=== COMMON package.json SCRIPTS ===');
const commonScripts = {
    start:     'node index.js',
    dev:       'nodemon index.js',
    test:      'jest --coverage',
    build:     'tsc',
    lint:      'eslint . --fix',
    'db:seed': 'node scripts/seed.js',
};
Object.entries(commonScripts).forEach(([name, cmd]) => {
    console.log(`  "npm run ${name}" → ${cmd}`);
});

// --- 6. What packages are recommended ---
console.log('\n=== ESSENTIAL BACKEND PACKAGES ===');
const packages = [
    { name: 'express',       type: 'dep',  use: 'Web framework' },
    { name: 'mongoose',      type: 'dep',  use: 'MongoDB ODM' },
    { name: 'dotenv',        type: 'dep',  use: 'Load .env files' },
    { name: 'bcryptjs',      type: 'dep',  use: 'Password hashing' },
    { name: 'jsonwebtoken',  type: 'dep',  use: 'JWT tokens' },
    { name: 'cors',          type: 'dep',  use: 'Enable CORS' },
    { name: 'morgan',        type: 'dep',  use: 'Request logging' },
    { name: 'nodemon',       type: 'dev',  use: 'Auto-restart server' },
    { name: 'jest',          type: 'dev',  use: 'Testing framework' },
];
packages.forEach(p => {
    const flag = p.type === 'dev' ? '--save-dev' : '';
    console.log(`  npm install ${flag} ${p.name}  →  ${p.use}`);
});
