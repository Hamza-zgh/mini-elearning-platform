const authClient = require('../grpc/authClient');

function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Access denied. No token provided.' });
  }

  const token = authHeader.split(' ')[1];

  authClient.validateToken({ token }, (err, response) => {
    if (err) {
      return res.status(500).json({ error: 'Authentication service error' });
    }

    if (!response.valid) {
      return res.status(401).json({ error: 'Invalid or expired token' });
    }

    req.userId = response.userId;
    next();
  });
}

module.exports = authMiddleware;