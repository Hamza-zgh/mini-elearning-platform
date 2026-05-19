const db = require('../database/db');

const courseController = {
  createCourse: (call, callback) => {
    const { title, description, instructor } = call.request;

    if (!title || !instructor) {
      return callback(null, {
        success: false,
        message: 'Title and instructor are required'
      });
    }

    db.run(
      'INSERT INTO courses (title, description, instructor) VALUES (?, ?, ?)',
      [title, description || '', instructor],
      function (err) {
        if (err) {
          return callback(null, {
            success: false,
            message: 'Failed to create course'
          });
        }

        db.get(
          'SELECT * FROM courses WHERE id = ?',
          [this.lastID],
          (err, row) => {
            if (err || !row) {
              return callback(null, {
                success: false,
                message: 'Course created but failed to retrieve'
              });
            }

            callback(null, {
              success: true,
              message: 'Course created successfully',
              course: {
                id: row.id,
                title: row.title,
                description: row.description,
                instructor: row.instructor,
                created_at: row.created_at
              }
            });
          }
        );
      }
    );
  },

  getCourses: (call, callback) => {
    db.all('SELECT * FROM courses ORDER BY created_at DESC', [], (err, rows) => {
      if (err) {
        return callback(null, {
          success: false,
          message: 'Failed to fetch courses',
          courses: []
        });
      }

      const courses = rows.map(row => ({
        id: row.id,
        title: row.title,
        description: row.description,
        instructor: row.instructor,
        created_at: row.created_at
      }));

      callback(null, {
        success: true,
        message: 'Courses retrieved successfully',
        courses
      });
    });
  },

  getCourseById: (call, callback) => {
    const { id } = call.request;

    db.get('SELECT * FROM courses WHERE id = ?', [id], (err, row) => {
      if (err) {
        return callback(null, {
          success: false,
          message: 'Database error'
        });
      }

      if (!row) {
        return callback(null, {
          success: false,
          message: 'Course not found'
        });
      }

      callback(null, {
        success: true,
        message: 'Course retrieved successfully',
        course: {
          id: row.id,
          title: row.title,
          description: row.description,
          instructor: row.instructor,
          created_at: row.created_at
        }
      });
    });
  },

  updateCourse: (call, callback) => {
    const { id, title, description, instructor } = call.request;

    if (!id) {
      return callback(null, {
        success: false,
        message: 'Course ID is required'
      });
    }

    // Build dynamic update query
    const updates = [];
    const values = [];

    if (title !== undefined) {
      updates.push('title = ?');
      values.push(title);
    }
    if (description !== undefined) {
      updates.push('description = ?');
      values.push(description);
    }
    if (instructor !== undefined) {
      updates.push('instructor = ?');
      values.push(instructor);
    }

    if (updates.length === 0) {
      return callback(null, {
        success: false,
        message: 'No fields to update'
      });
    }

    values.push(id);

    const query = `UPDATE courses SET ${updates.join(', ')} WHERE id = ?`;

    db.run(query, values, function (err) {
      if (err) {
        return callback(null, {
          success: false,
          message: 'Failed to update course'
        });
      }

      if (this.changes === 0) {
        return callback(null, {
          success: false,
          message: 'Course not found'
        });
      }

      db.get('SELECT * FROM courses WHERE id = ?', [id], (err, row) => {
        if (err || !row) {
          return callback(null, {
            success: false,
            message: 'Updated but failed to retrieve course'
          });
        }

        callback(null, {
          success: true,
          message: 'Course updated successfully',
          course: {
            id: row.id,
            title: row.title,
            description: row.description,
            instructor: row.instructor,
            created_at: row.created_at
          }
        });
      });
    });
  }
};

module.exports = courseController;