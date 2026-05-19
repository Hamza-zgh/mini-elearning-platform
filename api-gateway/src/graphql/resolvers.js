const authClient = require('../grpc/authClient');
const courseClient = require('../grpc/courseClient');
const enrollmentClient = require('../grpc/enrollmentClient');

function grpcPromise(client, method, request) {
  return new Promise((resolve, reject) => {
    client[method](request, (err, response) => {
      if (err) reject(err);
      else resolve(response);
    });
  });
}

const resolvers = {
  // Queries
  courses: () => grpcPromise(courseClient, 'getCourses', {}),
  
  course: ({ id }) => grpcPromise(courseClient, 'getCourseById', { id }),
  
  enrollments: () => grpcPromise(enrollmentClient, 'getEnrollments', {}),

  // Mutations
  register: ({ name, email, password }) => 
    grpcPromise(authClient, 'register', { name, email, password }),
  
  login: ({ email, password }) => 
    grpcPromise(authClient, 'login', { email, password }),
  
  createCourse: ({ title, description, instructor }) => 
    grpcPromise(courseClient, 'createCourse', { title, description, instructor }),
  
  enrollStudent: ({ courseId }, context) => {
    const userId = context.userId || 2;
    return grpcPromise(enrollmentClient, 'enrollStudent', { userId, courseId });
  }
};

module.exports = resolvers;