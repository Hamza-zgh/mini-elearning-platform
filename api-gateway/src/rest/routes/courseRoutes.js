const express = require('express');
const router = express.Router();
const courseClient = require('../../grpc/courseClient');
const authMiddleware = require('../../middleware/authMiddleware');

// POST /courses (protected)
router.post('/', authMiddleware, (req, res) => {
  const { title, description, instructor } = req.body;

  courseClient.createCourse({ title, description, instructor }, (err, response) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.status(response.success ? 201 : 400).json(response);
  });
});

// GET /courses
router.get('/', (req, res) => {
  courseClient.getCourses({}, (err, response) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.status(200).json(response);
  });
});

// GET /courses/:id
router.get('/:id', (req, res) => {
  const id = parseInt(req.params.id);

  courseClient.getCourseById({ id }, (err, response) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.status(response.success ? 200 : 404).json(response);
  });
});

// PUT /courses/:id (protected)
router.put('/:id', authMiddleware, (req, res) => {
  const id = parseInt(req.params.id);
  const { title, description, instructor } = req.body;

  courseClient.updateCourse({ id, title, description, instructor }, (err, response) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.status(response.success ? 200 : 400).json(response);
  });
});

module.exports = router;