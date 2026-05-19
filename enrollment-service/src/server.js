const { startServer } = require('./grpc/enrollmentServer');

console.log('Starting Enrollment Service...');
startServer();