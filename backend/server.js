const express = require('express');
const dotenv = require('dotenv');
const { MongoClient } = require('mongodb');
const bodyparser = require('body-parser');
const cors = require('cors');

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

// Get all passwords
app.get('/', async (req, res) => {
    const db = client.db(dbName);
    const collection = db.collection('passwords');
    const findResult = await collection.find({}).toArray();
    res.json(findResult);
});

// Save a password
app.post('/', async (req, res) => {
    const password = req.body;
    const db = client.db(dbName);
    const collection = db.collection('passwords');
    const insertResult = await collection.insertOne(password);
    res.send({ success: true, result: insertResult });
});

// Delete a password by ID
app.delete('/', async (req, res) => {
    const password = req.body; // Expecting { id: 1735... }
    const db = client.db(dbName);
    const collection = db.collection('passwords');
    const deleteResult = await collection.deleteOne(password);
    res.send({ success: true, result: deleteResult });
});

app.listen(port, () => {
    console.log(`Backend server listening on http://localhost:${port}`);
});