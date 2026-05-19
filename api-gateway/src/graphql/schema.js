const { buildSchema } = require('graphql');

const schema = buildSchema(`
  type User {
    id: Int
    name: String
    email: String
  }

  type AuthResponse {
    success: Boolean
    message: String
    token: String
    user: User
  }

  type Course {
    id: Int
    title: String
    description: String
    instructor: String
    created_at: String
  }

  type CourseResponse {
    success: Boolean
    message: String
    course: Course
  }

  type CoursesList {
    success: Boolean
    message: String
    courses: [Course]
  }

  type Enrollment {
    id: Int
    userId: Int
    courseId: Int
    enrolledAt: String
  }

  type EnrollResponse {
    success: Boolean
    message: String
    enrollment: Enrollment
  }

  type EnrollmentsList {
    success: Boolean
    message: String
    enrollments: [Enrollment]
  }

  type Query {
    courses: CoursesList
    course(id: Int!): CourseResponse
    enrollments: EnrollmentsList
  }

  type Mutation {
    register(name: String!, email: String!, password: String!): AuthResponse
    login(email: String!, password: String!): AuthResponse
    createCourse(title: String!, description: String, instructor: String!): CourseResponse
    enrollStudent(courseId: Int!): EnrollResponse
  }
`);

module.exports = schema;