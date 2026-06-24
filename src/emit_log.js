import amqp from 'amqplib';

const userName = process.env.producer_user,
      userPass = process.env.producer_pass,
      connectionString = process.env.broker_connection_string,
      exchangeName = process.env.exchange_name;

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
        exchangeName,
        msg
    }, null, 2
)}\n`);

try {
    const credentials = amqp.credentials.plain(userName, userPass);
    const rabbitCon = await amqp.connect(connectionString, { credentials });
    const channel = await rabbitCon.createChannel();
    const payload = Buffer.from(msg);
    channel.publish(exchangeName, '', payload);
    setTimeout(function() {
        console.log('[Done]: message sent!');
        channel.close();
        rabbitCon.close();
        process.exit(0);
    }, 500);
    
    
} catch(err) {
    console.error(`[CRITICAL ERROR] Execution stopped: ${err.message}`);
    process.exit(1);
}