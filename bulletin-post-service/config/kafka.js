const { Kafka } = require('kafkajs');

const kafka = new Kafka({
  clientId: 'bulletin-post-service',
  brokers: [process.env.KAFKA_BROKER || 'localhost:9092']
});

const producer = kafka.producer();

const initKafka = async () => {
    try {
        await producer.connect();
        console.log('🚀 Connected to Kafka Producer');
    } catch (err) {
        console.error('⚠️ Kafka connection failed:', err.message);
    }
};

initKafka();

module.exports = producer;
