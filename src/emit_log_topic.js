import amqp from 'amqplib';
const userName = process.env.producer_user,
      userPass = process.env.producer_pass,
      connectionString = process.env.broker_connection_string,
      exchangeName = process.env.exchange_name;
const speed = {
    2: 'FAST',
    1: 'SLOW',
};
const colors = {
    4: 'ORANGE',
    3: 'WHITE',
    2: 'GRAY',
    1: 'GREEN',
}
const animals = {
    4: 'FOX',
    3: 'RABBIT',
    2: 'ELEPHANT',
    1: 'TURTLE',
};
const randomSpeed = speed[Math.ceil(Math.random() * 2)];
const randomColor = colors[Math.ceil(Math.random() * 4)];
const randomAnimal = animals[Math.ceil(Math.random() * 4)];
const msg = `This a message with ${randomSpeed}.${randomColor}.${randomAnimal} topics`;
console.log(`[PRODUCER SETTINGS]:\n\n${JSON.stringify(
    {
        userName,
        userPass: '***',
        connectionString,
        exchangeName,
        msg
    }, null, 2
)}\n`);
try {
    const credentials = amqp.credentials.plain(userName, userPass);
    const rabbitCon = await amqp.connect(connectionString, { credentials });
    const channel = await rabbitCon.createConfirmChannel();
    const shutdown = async () => {
        console.warn('\nShutting down gracefully...');
        await channel.close();
        await rabbitCon.close();
        console.log('Connections closed!');
        process.exit(0);
    };
    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
    process.on('uncaughtException', (err) => {
        console.error(`[CRITICAL ERROR - uncaughtException] Execution stopped: ${err.message}`);
        shutdown();
    });
    const payload = Buffer.from(msg);
    channel.publish(exchangeName, `${randomSpeed}.${randomColor}.${randomAnimal}`, payload);
    const confirmation = await channel.waitForConfirms();
    console.log(`CONFIRMATION: ${confirmation}`);
    shutdown();
} catch(err) {
    console.error(`[CRITICAL ERROR] Execution stopped: ${err.message}`);
    process.exit(1);
}