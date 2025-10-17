const fs = require('fs');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const DB_FILE = path.join(__dirname,'data.sqlite');

if (fs.existsSync(DB_FILE)) {
  fs.unlinkSync(DB_FILE);
}
const db = new sqlite3.Database(DB_FILE);
db.serialize(()=>{
  db.run(CREATE TABLE users (id INTEGER PRIMARY KEY, email TEXT UNIQUE, name TEXT, password TEXT, role TEXT));
  db.run(CREATE TABLE products (id INTEGER PRIMARY KEY, category TEXT, name TEXT, default_price INTEGER, min_price INTEGER));
  db.run(CREATE TABLE quotes (id INTEGER PRIMARY KEY, user_id INTEGER, customer_name TEXT, roof_size INTEGER, selections TEXT, total INTEGER, created_at TEXT));

  const stmtU = db.prepare('INSERT INTO users (email,name,password,role) VALUES (?,?,?,?)');
  stmtU.run('admin@demo.com','Admin','DemoPass123','admin');
  stmtU.run('salesman@demo.com','Salesman','DemoPass123','salesman');
  stmtU.finalize();

  const stmtP = db.prepare('INSERT INTO products (category,name,default_price,min_price) VALUES (?,?,?,?)');
  stmtP.run('shingle','Tamko Heritage',445,445);
  stmtP.run('shingle','Tamko Titan',455,455);
  stmtP.run('shingle','GAF TimberlineHDZ',465,465);
  stmtP.run('underlayment','Synthetic',0,0);
  stmtP.run('underlayment','Peel & Stick',20,20);
  stmtP.finalize();

  console.log('Seed complete');
  db.close();
});
