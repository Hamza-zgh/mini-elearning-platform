const express = require('express');
const router = express.Router();
const enrollmentClient = require('../../grpc/enrollmentClient');
const authMiddleware = require('../../middleware/authMiddleware');

// POST /enrollments (protected)
router.post('/', authMiddleware, (req, res) => {
  const { courseId } = req.body;
  const userId = req.userId; // From authMiddleware

  enrollmentClient.enrollStudent({ userId, courseId }, (err, response) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.status(response.success ? 201 : 400).json(response);
  });
});

// GET /enrollments
router.get('/', (req, res) => {
  enrollmentClient.getEnrollments({}, (err, response) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.status(200).json(response);
  });
});

module.exports = router;