const { Kafka } = require('kafkajs');

const kafka = new Kafka({
  clientId: 'enrollment-service',
  brokers: ['localhost:9092']
});

const producer = kafka.producer();

async function connectProducer() {
  await producer.connect();
  console.log('Kafka producer connected');
}

async function publishEnrollmentCreated(enrollment) {
  try {
    await producer.send({
      topic: 'enrollment.created',
      messages: [
        {
          key: String(enrollment.id),
          value: JSON.stringify({
            event: 'enrollment.created',
            enrollmentId: enrollment.id,
            userId: enrollment.userId,
            courseId: enrollment.courseId,
            enrolledAt: enrollment.enrolledAt,
            timestamp: new Date().toISOString()
          })
        }
      ]
    });
    console.log(`Published enrollment.created event for enrollment ${enrollment.id}`);
  } catch (err) {
    console.error('Failed to publish enrollment event:', err);
  }
}

module.exports = {
  connectProducer,
  publishEnrollmentCreated,
  producer
};