# Chapter 6: NPM & package.json — "Node's Package Manager"

## The Story

Imagine you're building a restaurant. You could grow your own tomatoes, wheat, and raise your own cows. OR you could just order from suppliers.

NPM (Node Package Manager) is your supplier marketplace. Over 2 million packages available. Instead of writing everything from scratch, you `npm install express` and you have a full web framework in seconds.

**`package.json`** is your restaurant's inventory list — it records exactly what ingredients (packages) you need and what version.

---

## Initializing a Project

```bash
mkdir my-project
cd my-project
npm init -y           # creates package.json with defaults
```

This creates `package.json`:
```json
{
  "name": "my-project",
  "version": "1.0.0",
  "description": "",
  "main": "index.js",
  "scripts": {
    "test": "echo \"Error: no test specified\" && exit 1"
  },
  "keywords": [],
  "author": "",
  "license": "ISC"
}
```

---

## Installing Packages

```bash
# Install as dependency (needed in production)
npm install express
npm install mongoose
npm install bcryptjs

# Install as devDependency (only needed during development)
npm install --save-dev nodemon
npm install --save-dev jest

# Install globally (CLI tools)
npm install -g nodemon
```

After installing express, `package.json` updates automatically:
```json
{
  "dependencies": {
    "express": "^4.18.2"
  }
}
```

---

## Understanding `node_modules`

When you run `npm install`, packages download into `node_modules/` folder.

**IMPORTANT:** Never commit `node_modules/` to git. Add it to `.gitignore`.

When someone clones your project:
```bash
git clone myproject
cd myproject
npm install   # re-downloads all dependencies from package.json
```

---

## Version Numbers (Semantic Versioning)

```
"express": "^4.18.2"
              │  │ │
              │  │ └─ Patch: bug fixes (auto-update ok)
              │  └─── Minor: new features, backward compatible (auto-update ok)
              └────── Major: breaking changes (careful!)

^ means: update minor and patch automatically
~ means: update patch only
exact: "4.18.2" — never auto-update
```

---

## npm Scripts — Automate Commands

```json
{
  "scripts": {
    "start":   "node index.js",
    "dev":     "nodemon index.js",
    "test":    "jest",
    "build":   "tsc",
    "lint":    "eslint ."
  }
}
```

```bash
npm start       # runs: node index.js
npm run dev     # runs: nodemon index.js
npm test        # runs: jest
npm run build   # runs: tsc
```

---

## Essential Packages Every Backend Needs

| Package | Purpose |
|---------|---------|
| `express` | Web framework |
| `mongoose` | MongoDB ODM |
| `dotenv` | Load .env files |
| `bcryptjs` | Password hashing |
| `jsonwebtoken` | JWT authentication |
| `cors` | Cross-Origin Resource Sharing |
| `morgan` | HTTP request logger |
| `joi` / `zod` | Input validation |
| `nodemon` | Auto-restart on file changes (dev) |

---

## package-lock.json

When you `npm install`, a `package-lock.json` is created alongside `package.json`. This file **locks exact versions** of every package (including sub-dependencies) so that `npm install` gives everyone the exact same versions.

**Always commit `package-lock.json` to git.** It ensures everyone on your team uses the exact same package versions.

---

## Key Commands

```bash
npm init -y              # create package.json
npm install              # install all deps from package.json
npm install express      # add a dependency
npm install -D nodemon   # add a devDependency
npm uninstall express    # remove a package
npm update               # update packages
npm outdated             # check for outdated packages
npm list                 # list installed packages
npm run scriptname       # run a script
```

---

## Key Takeaway

NPM is the lifeblood of the Node.js ecosystem. `package.json` is the single source of truth for your project's dependencies and scripts. Master `npm init`, `npm install`, and `npm run` and you can manage any Node.js project efficiently.
