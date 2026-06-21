import amqp from 'amqplib';

const userName = process.env.producer_user,
      userPass = process.env.producer_pass,
      connectionString = process.env.broker_connection_string,
      queueName = process.env.queue_name;

let randomValue = Math.floor(Math.random() * 10);
let msg = 'Hello World!'
while(randomValue > 0) {
    msg += '.';
    randomValue--;
}

console.log(`[PRODUCER SETTINGS]:\n\n${JSON.stringify(
    {
        userName,
        userPass: '***',
        connectionString,
        queueName,
        msg
    }, null, 2
)}\n`);

try {
    const credentials = amqp.credentials.plain(userName, userPass);
    const rabbitCon = await amqp.connect(connectionString, { credentials });
    const channel = await rabbitCon.createChannel();
    const payload = Buffer.from(msg);
    channel.sendToQueue(queueName, payload, {
        persistent: true
    });
    await channel.close();
    await rabbitCon.close();
    console.log('[Done]: message sent!');
    process.exit(0);
} catch(err) {
    console.error(`[CRITICAL ERROR] Execution stopped: ${err.message}`);
    process.exit(1);
}