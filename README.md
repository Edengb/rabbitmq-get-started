# RabbitMQ Get Started

Producer and consumer setup with **Principle of Least Privilege (PoLP)** security model.

## Topics Pattern

A **Topics Pattern** enables selective message distribution based on pattern-matching routing keys where:
- **Publishers** send messages to a topic exchange with a multi-part routing key (e.g., `speed.color.animal`)
- **Topic exchanges** route messages to queues using wildcard binding patterns:
  - `*` matches exactly one word (e.g., `*.ORANGE.FOX` matches `FAST.ORANGE.FOX` but not `FAST.SLOW.ORANGE.FOX`)
  - `#` matches zero or more words (e.g., `FAST.#` matches `FAST.ORANGE.FOX` and `FAST.ORANGE`)
- **Subscribers** create exclusive queues and bind them to the topic exchange with wildcard patterns
- Each subscriber receives messages whose routing key matches their binding patterns

This is useful for filtering by multiple attributes, event routing with complex criteria, and selective event consumption.

## Setup

Start RabbitMQ container (see [containerized-rabbitmq/README.md](containerized-rabbitmq/README.md)):

### Create Exchange & Users

```bash
# Create publisher user - can only publish to amq.topic exchange
rabbitmqctl add_user producer '%&Super-Secret-Pr0ducer*@'
rabbitmqctl set_permissions -p / producer "" "^amq\.topic$" ""

# Create consumer user - can create/consume from auto-generated queues and bind to amq.topic
rabbitmqctl add_user consumer '@#Super-Secret-C0nsumer#@'
rabbitmqctl set_permissions -p / consumer "^amq\.gen-.*$" "^amq\.gen-.*$" "^(amq\.gen-.*|amq\.topic)$"
```

### Manage Exchanges & Bindings (CLI Reference)

```bash
# List exchanges
rabbitmqctl list_exchanges

# List bindings
rabbitmqctl list_bindings

# List queues
rabbitmqctl list_queues
```

### Role-Based Access Control (RBAC) for Queues and Bindings

When securing consumer connections, align user permissions with the exact operations the app performs:

**Queue Creation:**
- To generate a new queue (e.g., an auto-generated exclusive queue), the user requires `configure` and `write` permissions matching the queue's name pattern

**Binding Creation:**
- Attaching a queue to an exchange is a cross-resource operation
- The user requires:
  - `write` permission on the **Destination** (the Queue)
  - `read` permission on the **Source** (the Exchange)

**Example Permissions for Auto-Generated Exclusive Queues:**

If a consumer creates an auto-generated queue (amq.gen-...) and binds it to a topic exchange (amq.topic):

```bash
rabbitmqctl set_permissions -p / sub_user \
  "^amq\.gen-.*$" \
  "^amq\.gen-.*$" \
  "^(amq\.gen-.*|amq\.topic)$"
```

This breaks down as:
- **Configure** (`^amq\.gen-.*$`): Allows creating the random queue
- **Read** (`^(amq\.gen-.*|amq\.topic)$`): Allows reading the exchange to create the binding
- **Write** (`^amq\.gen-.*$`): Allows configuring the queue and acting as a binding destination

## Environment Variables

See [src/.env](src/.env):

```env
# Secrets must come from a VAULT!
producer_user='producer'
producer_pass='%&Super-Secret-Pr0ducer*@'

# Secrets must come from a VAULT!
consumer_user='consumer'
consumer_pass='@#Super-Secret-C0nsumer#@'

broker_connection_string='amqp://localhost:5672'
exchange_name='amq.topic'

# Consumer filtering - JSON array of topic binding patterns with wildcards
# * matches exactly one word, # matches zero or more words
# Example: ["*.ORANGE.*", "FAST.#"] to receive messages matching these patterns
topics='["FAST.*.*","*.ORANGE.*"]'
```

## Quick Start

Install dependencies:

```bash
cd src
npm install
```

### Run Producer (publishes topic messages)

Publishes a message with a multi-part routing key (e.g., `FAST.ORANGE.FOX`):

```bash
npm run start:producer
```

### Run Consumer (subscribes to topic patterns)

**Single Consumer** (receives messages matching the topics in .env):
```bash
npm run start:single:consumer
```

**Multiple Consumers** (4 parallel workers with PM2):
```bash
npm run start:multiple:consumer:4
```

To customize which topic patterns a consumer receives, modify the `topics` environment variable before running:

```bash
topics='["*.*.TURTLE"]' npm run start:single:consumer
```

**Stop all consumers:**
```bash
npm run delete:all:consumer
```

## How It Works

1. **Producer** (`emit_log_topic.js`):
   - Connects to the topic exchange (`amq.topic`)
   - Generates a random combination of speed, color, and animal
   - Publishes the message with a multi-part routing key: `{SPEED}.{COLOR}.{ANIMAL}`
   - Waits for broker confirmation before shutting down

2. **Consumer** (`recieve_logs_topic.js`):
   - Creates an auto-generated exclusive queue
   - Binds the queue to the topic exchange with wildcard patterns from the `topics` environment variable
   - Receives messages whose routing key matches any of the binding patterns
   - Processes messages immediately with `noAck: true` (no acknowledgments required)

## Key Concepts

- **Topic Exchange**: Routes messages to queues whose binding patterns match the message routing key using wildcards
- **Routing Key**: A dot-separated multi-part string (e.g., "FAST.ORANGE.FOX")
- **Binding Pattern**: Wildcard pattern that connects a queue to an exchange:
  - `*` matches exactly one word between dots
  - `#` matches zero or more words
- **Exclusive Queue**: Auto-generated queue that exists only for the lifetime of its connection

## References

- [RabbitMQ Tutorials - Topics (Tutorial 5)](https://www.rabbitmq.com/tutorials/tutorial-five-javascript)
