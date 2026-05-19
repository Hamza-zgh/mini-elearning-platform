const db = require('../database/db');
const { publishEnrollmentCreated } = require('../kafka/producer');

const enrollmentController = {
  enrollStudent: (call, callback) => {
    const { userId, courseId } = call.request;

    if (!userId || !courseId) {
      return callback(null, {
        success: false,
        message: 'userId and courseId are required'
      });
    }

    // Check if already enrolled
    db.get(
      'SELECT * FROM enrollments WHERE userId = ? AND courseId = ?',
      [userId, courseId],
      (err, row) => {
        if (err) {
          return callback(null, {
            success: false,
            message: 'Database error'
          });
        }

        if (row) {
          return callback(null, {
            success: false,
            message: 'Student already enrolled in this course'
          });
        }

        // Create enrollment
        db.run(
          'INSERT INTO enrollments (userId, courseId) VALUES (?, ?)',
          [userId, courseId],
          async function (err) {
            if (err) {
              return callback(null, {
                success: false,
                message: 'Failed to create enrollment'
              });
            }

            const enrollment = {
              id: this.lastID,
              userId,
              courseId,
              enrolledAt: new Date().toISOString()
            };

            // Publish Kafka event
            await publishEnrollmentCreated(enrollment);

            callback(null, {
              success: true,
              message: 'Student enrolled successfully',
              enrollment
            });
          }
        );
      }
    );
  },

  getEnrollments: (call, callback) => {
    db.all('SELECT * FROM enrollments ORDER BY enrolledAt DESC', [], (err, rows) => {
      if (err) {
        return callback(null, {
          success: false,
          message: 'Failed to fetch enrollments',
          enrollments: []
        });
      }

      const enrollments = rows.map(row => ({
        id: row.id,
        userId: row.userId,
        courseId: row.courseId,
        enrolledAt: row.enrolledAt
      }));

      callback(null, {
        success: true,
        message: 'Enrollments retrieved successfully',
        enrollments
      });
    });
  }
};

module.exports = enrollmentController;