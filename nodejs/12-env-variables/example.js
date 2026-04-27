// ============================================================
// CHAPTER 12: ENVIRONMENT VARIABLES
// Run: node example.js
// (dotenv not required for this demo — uses process.env directly)
// For real usage: npm install dotenv
// ============================================================

// In real projects: require('dotenv').config();  ← at very top!
// For this demo, we'll set variables manually

// Simulate what dotenv loads from .env file
process.env.PORT       = process.env.PORT       || '3000';
process.env.NODE_ENV   = process.env.NODE_ENV   || 'development';
process.env.DB_URL     = process.env.DB_URL     || 'mongodb://localhost:27017/myapp';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'demo-secret-key-change-in-production';

// ============================================================
// CONFIG MODULE PATTERN (centralized configuration)
// ============================================================
const config = {
    port:    parseInt(process.env.PORT) || 3000,
    env:     process.env.NODE_ENV || 'development',

    db: {
        url:  process.env.DB_URL  || 'mongodb://localhost/devdb',
        name: process.env.DB_NAME || 'myapp',
    },

    jwt: {
        secret:    process.env.JWT_SECRET,
        expiresIn: process.env.JWT_EXPIRES_IN || '7d',
    },

    email: {
        host: process.env.EMAIL_HOST || 'smtp.gmail.com',
        port: parseInt(process.env.EMAIL_PORT) || 587,
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    },

    // Computed helpers
    isDev:  process.env.NODE_ENV === 'development',
    isProd: process.env.NODE_ENV === 'production',
    isTest: process.env.NODE_ENV === 'test',
};

// ============================================================
// VALIDATE REQUIRED VARIABLES
// ============================================================
function validateConfig(cfg) {
    const required = [
        ['JWT_SECRET', cfg.jwt.secret],
        ['DB_URL',     cfg.db.url],
    ];

    const missing = required
        .filter(([, value]) => !value)
        .map(([key]) => key);

    if (missing.length > 0) {
        console.error('❌ Missing required environment variables:', missing.join(', '));
        console.error('   Create a .env file with these variables set.');
        process.exit(1);
    }
    console.log('✅ All required environment variables are set.');
}

// ============================================================
// DEMO OUTPUT
// ============================================================
console.log('=== ENVIRONMENT CONFIGURATION ===\n');

validateConfig(config);

console.log('\n--- App Settings ---');
console.log('Port:      ', config.port);
console.log('Env:       ', config.env);
console.log('Is Dev:    ', config.isDev);
console.log('Is Prod:   ', config.isProd);

console.log('\n--- Database ---');
console.log('DB URL:    ', config.db.url);
console.log('DB Name:   ', config.db.name);

console.log('\n--- JWT ---');
// Never print the actual secret — just confirm it's set
console.log('JWT Secret:', config.jwt.secret ? '[SET ✅]' : '[NOT SET ❌]');
console.log('JWT Expiry:', config.jwt.expiresIn);

console.log('\n--- Email ---');
console.log('Host:      ', config.email.host);
console.log('Port:      ', config.email.port);
console.log('User:      ', config.email.user || '[not set]');

// ============================================================
// HOW TO USE IN OTHER FILES
// ============================================================
console.log('\n=== HOW TO USE IN OTHER FILES ===');
console.log(`
// config.js (at project root or config/ folder)
require('dotenv').config();
module.exports = {
    port:      parseInt(process.env.PORT) || 3000,
    dbUrl:     process.env.DB_URL,
    jwtSecret: process.env.JWT_SECRET,
    isDev:     process.env.NODE_ENV === 'development',
};

// In any other file:
const config = require('./config');
const mongoose = require('mongoose');

mongoose.connect(config.dbUrl);  // uses the env variable safely

const app = require('express')();
app.listen(config.port, () => console.log('Running on port', config.port));
`);

// ============================================================
// ACCESSING process.env DIRECTLY
// ============================================================
console.log('=== process.env DIRECT ACCESS ===');
console.log('All env keys:', Object.keys(process.env).length, 'variables in environment');
console.log('Node version env:', process.version);
console.log('Platform:        ', process.platform);
