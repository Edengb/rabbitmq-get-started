import amqp from 'amqplib';
const userName = process.env.consumer_user,
      userPass = process.env.consumer_pass,
      connectionString = process.env.broker_connection_string,
      exchangeName = process.env.exchange_name,
      logLevels = JSON.parse(process.env.logLevels || []);
console.log(`[CONSUMER SETTINGS]:\n\n${JSON.stringify({ userName, userPass: '***', connectionString, exchangeName, logLevels }, null, 2)}\n`);
try {
    const credentials = amqp.credentials.plain(userName, userPass);
    const rabbitCon = await amqp.connect(connectionString, { credentials });
    const channel = await rabbitCon.createChannel();
    
    // Graceful Shutdown Handlers
    const shutdown = () => {
        console.warn('\nShutting down gracefully...');
        channel.close();
        rabbitCon.close();
        console.log('Connections closed!');
        process.exit(0);
    };
    
    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
    process.on('uncaughtException', (err) => {
        console.error(`[CRITICAL ERROR - uncaughtException] Execution stopped: ${err.message}`);
        shutdown();
    });
    
    const q = await channel.assertQueue('', {
        exclusive: true
    });
    
    for(const severity of  logLevels) {
        channel.bindQueue(q.queue, exchangeName, severity);   
    }
    
    // Consume from the auto-generated queue (q.queue)
    channel.consume(q.queue, (msg) => {
        console.log('[x] RECEIVED: ' + msg.content.toString());
    }, {
        noAck: true
    });
} catch(err) {
    console.error(`[CRITICAL ERROR] Execution stopped: ${err.message}`);
    process.exit(1);
}