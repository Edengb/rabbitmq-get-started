# RabbitMQ Get Started

Producer and consumer setup with **Principle of Least Privilege (PoLP)** security model.

## Setup

Start RabbitMQ container (see [containerized-rabbitmq/README.md](containerized-rabbitmq/README.md)):


## Create Queue & Users

### 1. Create the queue using `rabbitmqadmin`:

```bash
rabbitmqadmin -u admin -p admin declare queue --name "helloworld-queue" --durable true --type "quorum"
```

### 2. Create users and set permissions using `rabbitmqctl`:

```bash
# Create producer user - can only publish to helloworld-queue and default exchange
rabbitmqctl add_user producer '%&Super-Secret-Pr0ducer*@'
rabbitmqctl set_permissions -p / producer "" "^amq\.default$|^helloworld-queue$" ""

# Create consumer user - can only consume from helloworld-queue
rabbitmqctl add_user consumer '@#Super-Secret-C0nsumer#@'
rabbitmqctl set_permissions -p / consumer "" "" "^helloworld-queue$"
```

### 3. Verify:

```bash
rabbitmqctl list_users
rabbitmqctl list_permissions
rabbitmqctl list_queues
```

## Cleanup

```bash
rabbitmqctl delete_user producer
rabbitmqctl delete_user consumer
rabbitmqctl delete_queue helloworld-queue
```

## Environment Variables

See [src/.env](src/.env):

```env
producer_user='producer'
producer_pass='%&Super-Secret-Pr0ducer*@'
consumer_user='consumer'
consumer_pass='@#Super-Secret-C0nsumer#@'
broker_connection_string='amqp://localhost:5672'
queue_name='helloworld-queue'
```

## Quick Start

Install dependencies and start the application:

```bash
npm install
npm start:producer
npm start:consumer
```

## References

- [RabbitMQ Tutorials - JavaScript](https://www.rabbitmq.com/tutorials/tutorial-one-javascript)
