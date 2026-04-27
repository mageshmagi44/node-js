// ============================================================
// greeter.js — A module that exports a single function
// ============================================================

function greet(name, title) {
    const salutation = title ? `${title} ${name}` : name;
    return `Hello, ${salutation}! Welcome to Node.js.`;
}

// Export a single function directly
module.exports = greet;
