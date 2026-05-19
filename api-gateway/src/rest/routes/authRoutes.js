const express = require('express');
const router = express.Router();
const authClient = require('../../grpc/authClient');

// POST /auth/register
router.post('/register', (req, res) => {
  const { name, email, password } = req.body;

  authClient.register({ name, email, password }, (err, response) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.status(response.success ? 201 : 400).json(response);
  });
});

// POST /auth/login
router.post('/login', (req, res) => {
  const { email, password } = req.body;

  authClient.login({ email, password }, (err, response) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.status(response.success ? 200 : 401).json(response);
  });
});

module.exports = router;