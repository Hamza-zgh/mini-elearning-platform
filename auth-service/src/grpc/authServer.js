const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');
const path = require('path');
const authController = require('../controllers/authController');

const PROTO_PATH = path.join(__dirname, '../../proto/auth.proto');

const packageDefinition = protoLoader.loadSync(PROTO_PATH, {
  keepCase: true,
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true
});

const authProto = grpc.loadPackageDefinition(packageDefinition).auth;

function startServer() {
  const server = new grpc.Server();

  server.addService(authProto.AuthService.service, {
    register: authController.register,
    login: authController.login,
    validateToken: authController.validateToken
  });

  const PORT = '0.0.0.0:50051';
  
  server.bindAsync(PORT, grpc.ServerCredentials.createInsecure(), (err, port) => {
    if (err) {
      console.error('Failed to start auth server:', err);
      return;
    }
    console.log(`Auth gRPC server running at ${PORT}`);
    server.start();
  });
}

module.exports = { startServer };