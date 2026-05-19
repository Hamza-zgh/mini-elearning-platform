const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');
const path = require('path');
const enrollmentController = require('../controllers/enrollmentController');
const { connectProducer } = require('../kafka/producer');

const PROTO_PATH = path.join(__dirname, '../../proto/enrollment.proto');

const packageDefinition = protoLoader.loadSync(PROTO_PATH, {
  keepCase: true,
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true
});

const enrollmentProto = grpc.loadPackageDefinition(packageDefinition).enrollment;

async function startServer() {
  // Connect Kafka producer first
  await connectProducer();

  const server = new grpc.Server();

  server.addService(enrollmentProto.EnrollmentService.service, {
    enrollStudent: enrollmentController.enrollStudent,
    getEnrollments: enrollmentController.getEnrollments
  });

  const PORT = '0.0.0.0:50053';

  server.bindAsync(PORT, grpc.ServerCredentials.createInsecure(), (err, port) => {
    if (err) {
      console.error('Failed to start enrollment server:', err);
      return;
    }
    console.log(`Enrollment gRPC server running at ${PORT}`);
    server.start();
  });
}

module.exports = { startServer };