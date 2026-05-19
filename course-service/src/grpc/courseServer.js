const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');
const path = require('path');
const courseController = require('../controllers/courseController');

const PROTO_PATH = path.join(__dirname, '../../proto/course.proto');

const packageDefinition = protoLoader.loadSync(PROTO_PATH, {
  keepCase: true,
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true
});

const courseProto = grpc.loadPackageDefinition(packageDefinition).course;

function startServer() {
  const server = new grpc.Server();

  server.addService(courseProto.CourseService.service, {
    createCourse: courseController.createCourse,
    getCourses: courseController.getCourses,
    getCourseById: courseController.getCourseById,
    updateCourse: courseController.updateCourse
  });

  const PORT = '0.0.0.0:50052';

  server.bindAsync(PORT, grpc.ServerCredentials.createInsecure(), (err, port) => {
    if (err) {
      console.error('Failed to start course server:', err);
      return;
    }
    console.log(`Course gRPC server running at ${PORT}`);
    server.start();
  });
}

module.exports = { startServer };