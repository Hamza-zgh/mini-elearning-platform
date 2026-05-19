const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../database/db');

const JWT_SECRET = 'your-secret-key-change-in-production';
const SALT_ROUNDS = 10;

const authController = {
  register: (call, callback) => {
    const { name, email, password } = call.request;

    // Check if user exists
    db.get('SELECT * FROM users WHERE email = ?', [email], (err, row) => {
      if (err) {
        return callback(null, { success: false, message: 'Database error' });
      }
      if (row) {
        return callback(null, { success: false, message: 'Email already registered' });
      }

      // Hash password and insert
      const hashedPassword = bcrypt.hashSync(password, SALT_ROUNDS);
      
      db.run(
        'INSERT INTO users (name, email, password) VALUES (?, ?, ?)',
        [name, email, hashedPassword],
        function (err) {
          if (err) {
            return callback(null, { success: false, message: 'Failed to create user' });
          }

          const user = {
            id: this.lastID,
            name,
            email
          };

          const token = jwt.sign(
            { userId: user.id, email: user.email },
            JWT_SECRET,
            { expiresIn: '24h' }
          );

          callback(null, {
            success: true,
            message: 'User registered successfully',
            token,
            user
          });
        }
      );
    });
  },

  login: (call, callback) => {
    const { email, password } = call.request;

    db.get('SELECT * FROM users WHERE email = ?', [email], (err, row) => {
      if (err) {
        return callback(null, { success: false, message: 'Database error' });
      }
      if (!row) {
        return callback(null, { success: false, message: 'Invalid email or password' });
      }

      const validPassword = bcrypt.compareSync(password, row.password);
      if (!validPassword) {
        return callback(null, { success: false, message: 'Invalid email or password' });
      }

      const token = jwt.sign(
        { userId: row.id, email: row.email },
        JWT_SECRET,
        { expiresIn: '24h' }
      );

      const user = {
        id: row.id,
        name: row.name,
        email: row.email
      };

      callback(null, {
        success: true,
        message: 'Login successful',
        token,
        user
      });
    });
  },

  validateToken: (call, callback) => {
    const { token } = call.request;

    if (!token) {
      return callback(null, { valid: false, message: 'No token provided' });
    }

    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      callback(null, {
        valid: true,
        userId: decoded.userId,
        message: 'Token is valid'
      });
    } catch (err) {
      callback(null, {
        valid: false,
        userId: 0,
        message: 'Invalid or expired token'
      });
    }
  }
};

module.exports = authController;