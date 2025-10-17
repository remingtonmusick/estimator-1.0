const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const fs = require('fs');
const jwt = require('jsonwebtoken');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const DB_FILE = path.join(__dirname,'data.sqlite');
const app = express();
app.use(cors());
app.use(bodyParser.json());
app.use('/uploads', express.static(path.join(__dirname,'uploads')));

const SECRET = 'dev_secret_change_me';

function initDb() {
  const exists = fs.existsSync(DB_FILE);
  const db = new sqlite3.Database(DB_FILE);
  if (!exists) {
    db.serialize(() => {
      db.run(CREATE TABLE users (id INTEGER PRIMARY KEY, email TEXT UNIQUE, name TEXT, password TEXT, role TEXT));
      db.run(CREATE TABLE products (id INTEGER PRIMARY KEY, category TEXT, name TEXT, default_price INTEGER, min_price INTEGER));
      db.run(CREATE TABLE quotes (id INTEGER PRIMARY KEY, user_id INTEGER, customer_name TEXT, roof_size INTEGER, selections TEXT, total INTEGER, created_at TEXT));
    });
  }
  return db;
}

const db = initDb();

// Simple auth (email/password) - demo only
app.post('/api/login', (req,res)=>{
  const { email, password } = req.body;
  db.get('SELECT * FROM users WHERE email = ? AND password = ?', [email, password], (err,row)=>{
    if (err) return res.status(500).send({error: 'db'});
    if (!row) return res.status(401).send({error:'invalid'});
    const token = jwt.sign({ id: row.id, email: row.email, role: row.role }, SECRET, { expiresIn: '8h' });
    res.send({ token, user: { id: row.id, email: row.email, name: row.name, role: row.role }});
  });
});

// Products
app.get('/api/products', (req,res)=>{
  db.all('SELECT * FROM products',[],(err,rows)=> {
    if (err) return res.status(500).send({error:'db'});
    res.send(rows);
  });
});

// Save quote
app.post('/api/quotes', (req,res)=>{
  const { token, customer_name, roof_size, selections, total } = req.body;
  // Simple token decode
  let userId = null;
  try {
    const decoded = jwt.verify(token, SECRET);
    userId = decoded.id;
  } catch(e){
    return res.status(401).send({error:'auth'});
  }
  const created_at = new Date().toISOString();
  db.run('INSERT INTO quotes (user_id, customer_name, roof_size, selections, total, created_at) VALUES (?,?,?,?,?,?)',
    [userId, customer_name, roof_size, JSON.stringify(selections), total, created_at], function(err){
      if (err) return res.status(500).send({error:'db'});
      res.send({ id: this.lastID, user_id: userId });
    });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, ()=> console.log('Server running on', PORT));
