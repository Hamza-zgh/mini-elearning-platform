const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

const dbPath = path.join(__dirname, 'auth.db');
const db = new sqlite3.Database(dbPath);

// Initialize schema
const schemaPath = path.join(__dirname, 'schema.sql');
const schema = fs.readFileSync(schemaPath, 'utf8');

db.serialize(() => {
  db.exec(schema, (err) => {
    if (err) {
      console.error('Error creating schema:', err);
    } else {
      console.log('Auth database initialized successfully');
    }
  });
});

module.exports = db;