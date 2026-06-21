import amqp from 'amqplib';

const userName = process.env.consumer_user,
      userPass = process.env.consumer_pass,
      connectionString = process.env.broker_connection_string,
      queueName = process.env.queue_name;

console.log(`[CONSUMER SETTINGS]:\n\n${JSON.stringify(
    {
        userName,
        userPass: '***',
        connectionString,
        queueName
    }, null, 2
)}\n`);

try {
    const credentials = amqp.credentials.plain(userName, userPass);
    const rabbitCon = await amqp.connect(connectionString, { credentials });
    const channel = await rabbitCon.createChannel();
    //channel.prefetch(1);

    process.on('uncaughtException', (err) => {
        console.error(`[CRITICAL ERROR - uncaughtException] Execution stopped: ${err.message}`);
        channel.close();
        rabbitCon.close();
        console.log('Connections closed!');
        process.exit(1); 
    });

    channel.consume(queueName, (msg) => {
        const secs = msg.content.toString().split('.').length - 1;
        console.log('[x] RECIEVED: ' + msg.content.toString());
        if(secs === 3) {
            console.error('[x] Fake Error!');
            throw new Error('Fake Error!');
        }
        setTimeout(() => {
            console.log('[x] DONE');
            channel.ack(msg);
        }, secs * 1000)
    }, {
        noAck: false
    });
} catch(err) {
    console.error(`[CRITICAL ERROR] Execution stopped: ${err.message}`);
    process.exit(1);
}

