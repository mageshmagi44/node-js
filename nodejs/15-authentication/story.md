# Chapter 15: Authentication — "Knowing Who You Are"

## The Story

Imagine a hotel. When you check in, you show your ID, and they give you a **keycard**. For every room you want to access, you swipe the keycard. The keycard proves who you are without you having to show your ID again every time.

JWT (JSON Web Token) is that keycard for web APIs.

1. **Register/Login** → show your credentials (email + password) → hotel gives you a keycard (JWT token)
2. **Every request** → swipe your keycard (send the token in the header) → server lets you in

---

## The Two Parts

### Authentication — "Who are you?"
- Login with email + password → get a JWT token

### Authorization — "Are you allowed to do this?"
- Admin can delete users
- Regular user can only update their own profile

---

## How JWT Works

```
Header.Payload.Signature

eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.
eyJpZCI6MSwibmFtZSI6Ik1hZ2VzaCIsInJvbGUiOiJhZG1pbiJ9.
SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c
```

- **Header**: algorithm type
- **Payload**: your data (id, name, role) — NOT encrypted, just encoded
- **Signature**: created with your secret key — tamper-proof

---

## Password Hashing with bcrypt

**NEVER store plain text passwords!**

```javascript
const bcrypt = require('bcryptjs');

// Hash password before saving
const salt = await bcrypt.genSalt(10);  // 10 = complexity
const hashed = await bcrypt.hash('mypassword', salt);
// hashed: "$2a$10$..."

// Compare on login
const isMatch = await bcrypt.compare('mypassword', hashed);
// true ✅
```

---

## Full Auth Flow

### Register
```javascript
POST /auth/register
Body: { name, email, password }

1. Check if email already exists
2. Hash the password (bcrypt)
3. Create user in database
4. Return JWT token
```

### Login
```javascript
POST /auth/login
Body: { email, password }

1. Find user by email
2. Compare password with bcrypt
3. If match → create JWT token
4. Return token
```

### Protected Route
```javascript
GET /profile
Headers: Authorization: Bearer <token>

1. Extract token from header
2. Verify token with jwt.verify()
3. Attach user data to req.user
4. Allow access to route
```

---

## Creating JWT Tokens

```javascript
const jwt = require('jsonwebtoken');

// Create token
const token = jwt.sign(
    { id: user._id, email: user.email, role: user.role },  // payload
    process.env.JWT_SECRET,  // secret key
    { expiresIn: '7d' }      // expiry
);

// Verify token
try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log(decoded.id);    // user id
    console.log(decoded.email); // user email
    console.log(decoded.role);  // user role
} catch (err) {
    // Token invalid or expired
    console.error('Invalid token');
}
```

---

## Auth Middleware

```javascript
function protect(req, res, next) {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'No token provided' });
    }
    
    const token = authHeader.split(' ')[1];
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;  // attach user info to request
        next();
    } catch (err) {
        res.status(401).json({ error: 'Invalid or expired token' });
    }
}

// Role-based access control
function authorize(...roles) {
    return (req, res, next) => {
        if (!roles.includes(req.user.role)) {
            return res.status(403).json({ error: 'Access denied' });
        }
        next();
    };
}

// Usage
app.get('/profile', protect, getProfile);
app.delete('/users/:id', protect, authorize('admin'), deleteUser);
```

---

## Key Takeaway

Authentication = bcrypt for passwords + JWT for sessions. The flow is: register (hash password, store) → login (verify password, issue token) → protect routes (verify token in middleware). Always store JWT_SECRET in `.env`. Never store passwords in plain text. Token expiry + refresh tokens make it production-ready.
