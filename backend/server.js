const express = require('express');
const dotenv = require('dotenv');
const { MongoClient } = require('mongodb');
const bodyparser = require('body-parser');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Add this secret key (In a real app, put this in your .env file)
const SECRET_KEY = "mysecretkey123";
dotenv.config();

// Config
const url = process.env.MONGO_URI;
const client = new MongoClient(url);
const dbName = 'passop'; // Database Name
const app = express();
const port = 3000;

// Middleware
app.use(bodyparser.json());
app.use(cors());

// Connect to MongoDB
client.connect();

// -------------------------------------------------------------
// USER AUTHENTICATION ROUTES
// -------------------------------------------------------------

// 👇 THIS IS THE NEW LINE TO VERIFY DEPLOYMENT 👇
console.log("Authentication routes are loaded!"); 

// 1. SIGNUP ROUTE (Create a new user)
app.post('/signup', async (req, res) => {
    const { username, password } = req.body;
    const db = client.db(dbName);
    const usersCollection = db.collection('users');

    // Check if user already exists
    const existingUser = await usersCollection.findOne({ username });
    if (existingUser) {
        return res.status(400).json({ success: false, message: "User already exists" });
    }

    // Encrypt the password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Save user to database
    await usersCollection.insertOne({ 
        username, 
        password: hashedPassword 
    });

    res.json({ success: true, message: "User created successfully" });
});

// 2. LOGIN ROUTE (Get a token)
app.post('/login', async (req, res) => {
    const { username, password } = req.body;
    const db = client.db(dbName);
    const usersCollection = db.collection('users');

    // Find user
    const user = await usersCollection.findOne({ username });
    if (!user) {
        return res.status(400).json({ success: false, message: "User not found" });
    }

    // Compare passwords
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
        return res.status(400).json({ success: false, message: "Invalid credentials" });
    }

    // Generate Token (The "Wristband")
    const token = jwt.sign({ username: user.username }, SECRET_KEY, { expiresIn: '1h' });

    res.json({ success: true, token, username: user.username });
});

// -------------------------------------------------------------
// MIDDLEWARE (The Security Guard)
// -------------------------------------------------------------
const authenticateToken = (req, res, next) => {
    // 1. Get the token from the request header
    const token = req.headers['authorization'];
    
    // 2. If no token, stop them right here
    if (!token) {
        return res.status(401).json({ success: false, message: "Access Denied. No token provided." });
    }

    // 3. Verify the token
    try {
        const tokenValue = token.split(" ")[1]; // Remove "Bearer " if present, or just use token if handled by client
        // In your case, client sends "Bearer <token>", so we usually split. 
        // But your client code sends `Bearer ${token}`. 
        // Standard JWT verification libraries often want just the token.
        // Let's stick to your current working logic:
        // If your library expects "Bearer <token>" directly, keep it. 
        // If it expects just the token string, you might need: const tokenValue = token.split(' ')[1];
        // HOWEVER, based on your previous code working, we will stick to what you had:
        
        // NOTE: Standard practice is `jwt.verify(tokenValue, ...)` but if your client sends just the token in header 
        // or if you handle the "Bearer" split differently, keep this. 
        // *Correction*: Your client sends "Bearer <token>". 
        // `jwt.verify` usually fails if "Bearer " is included in the string.
        // I will add the safety split here to be 100% sure it works.
        
        const actualToken = token.startsWith('Bearer ') ? token.slice(7, token.length) : token;

        const verified = jwt.verify(actualToken, SECRET_KEY);
        req.user = verified; // Attach the user info to the request
        next(); // Allow them to proceed to the route
    } catch (err) {
        res.status(400).json({ success: false, message: "Invalid Token" });
    }
};

// Get all passwords
app.get('/', authenticateToken, async (req, res) => {
    const db = client.db(dbName);
    const collection = db.collection('passwords');
    
    // Only get passwords for the logged-in user
    const findResult = await collection.find({ username: req.user.username }).toArray();
    res.json(findResult);
});

// Save a password
app.post('/', authenticateToken, async (req, res) => {
    const password = req.body;
    const db = client.db(dbName);
    const collection = db.collection('passwords');
    
    // Add the username so we know who owns it
    const newPassword = { ...password, username: req.user.username };

    const insertResult = await collection.insertOne(newPassword);
    res.send({ success: true, result: insertResult });
});

// Delete a password by ID
app.delete('/', authenticateToken, async (req, res) => {
    const password = req.body;
    const db = client.db(dbName);
    const collection = db.collection('passwords');
    
    // Only delete if it belongs to the user
    const deleteResult = await collection.deleteOne({ 
        id: password.id, 
        username: req.user.username 
    });
    
    res.send({ success: true, result: deleteResult });
});

app.listen(port, () => {
    console.log(`Backend server listening on http://localhost:${port}`);
});