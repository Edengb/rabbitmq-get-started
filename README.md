# RabbitMQ Get Started

Producer and consumer setup with **Principle of Least Privilege (PoLP)** security model.

## Work Queue / Task Queue Pattern

A **Work Queue** (also called Task Queue) is a distributed task processing pattern where:
- **Producers** send tasks to a queue without waiting for results
- **Consumers** pick up and process tasks from the queue
- Multiple consumers can work in parallel, distributing the workload
- RabbitMQ ensures each task is processed by exactly one consumer (fair dispatch)

This is useful for long-running operations, background jobs, and distributing work across multiple worker processes.

## Setup

Start RabbitMQ container (see [containerized-rabbitmq/README.md](containerized-rabbitmq/README.md)):


## Create Queue & Users

### 1. Create the queue using `rabbitmqadmin`:

```bash
rabbitmqadmin -u admin -p admin declare queue --name "task_queue" --durable true --type "classic"
```

### 2. Create users and set permissions using `rabbitmqctl`:

```bash
# Create producer user - can only publish to task_queue and default exchange
rabbitmqctl add_user producer '%&Super-Secret-Pr0ducer*@'
rabbitmqctl set_permissions -p / producer "" "^amq\.default$|^task_queue$" ""

# Create consumer user - can only consume from task_queue
rabbitmqctl add_user consumer '@#Super-Secret-C0nsumer#@'
rabbitmqctl set_permissions -p / consumer "" "" "^task_queue$"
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
rabbitmqctl delete_queue task_queue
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

Install dependencies:

```bash
npm install
```

### Run Producer (sends tasks)

```bash
npm run start:producer
```

### Run Consumers (processes tasks)

**Single Consumer:**
```bash
npm run start:single:consumer
```

**Multiple Consumers (3 parallel workers with PM2):**
```bash
npm run start:multiple:consumer:3
```

**Stop all consumers:**
```bash
npm run delete:all:consumer
```

## References

- [RabbitMQ Tutorials - JavaScript](https://www.rabbitmq.com/tutorials/tutorial-two-javascript)
