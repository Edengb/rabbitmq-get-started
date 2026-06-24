# RabbitMQ Get Started

Producer and consumer setup with **Principle of Least Privilege (PoLP)** security model.

### Direct Routing Pattern

A **Direct Routing** pattern enables selective message distribution based on routing keys where:
- **Publishers** send messages to a direct exchange with a specific routing key (e.g., severity level)
- **Direct exchanges** route messages to queues whose binding key matches the message's routing key exactly
- **Subscribers** create exclusive queues bound to the exchange with specific routing keys they care about
- Each subscriber only receives messages that match their selected routing keys

This is useful for log severity filtering, selective task processing, and decoupling services based on message type.

## Setup

Start RabbitMQ container (see [containerized-rabbitmq/README.md](containerized-rabbitmq/README.md)):

### Create Exchange & Users

```bash
# Create publisher user - can only publish to logs.fanout exchange
rabbitmqctl add_user producer '%&Super-Secret-Pr0ducer*@'
rabbitmqctl set_permissions -p / producer "" "^amq\.direct$" ""

# Create consumer user - can create/consume from auto-generated queues and bind to amq.fanout
rabbitmqctl add_user consumer '@#Super-Secret-C0nsumer#@'
rabbitmqctl set_permissions -p / consumer "^amq\.gen-.*$" "^amq\.gen-.*$" "^(amq\.gen-.*|amq\.direct)$"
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

If a consumer creates an auto-generated queue (amq.gen-...) and binds it to a specific exchange (logs.fanout):

```bash
rabbitmqctl set_permissions -p / sub_user \
  "^amq\.gen-.*$" \
  "^amq\.gen-.*$" \
  "^(amq\.gen-.*|amq\.direct)$"
```

This breaks down as:
- **Configure** (`^amq\.gen-.*$`): Allows creating the random queue
- **Read** (`^^(amq\.gen-.*|amq\.direct)$`): Allows reading the exchange to create the binding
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
exchange_name='amq.direct'

# Consumer filtering - JSON array of routing keys/severity levels to subscribe to
# Example: ["ERROR", "INFO"] to receive ERROR and INFO level messages
logLevels='["ERROR","INFO","DEBUG"]'
```

## Quick Start

Install dependencies:

```bash
cd src
npm install
```

### Run Producer (publishes log messages)

Publishes a random log message with a routing key (ERROR, INFO, or DEBUG):

```bash
npm run start:producer
```

### Run Consumer (subscribes to severity levels)

**Single Consumer** (receives ERROR, INFO, and DEBUG messages):
```bash
npm run start:single:consumer
```

**Multiple Consumers** (3 parallel workers with PM2):
```bash
npm run start:multiple:consumer:3
```

To customize which severity levels a consumer receives, modify the `logLevels` environment variable before running:

```bash
logLevels='["ERROR"]' npm run start:single:consumer
```

**Stop all consumers:**
```bash
npm run delete:all:consumer
```

## How It Works

1. **Producer** (`emit_log_direct.js`):
   - Connects to the direct exchange (`amq.direct`)
   - Generates a random log severity (ERROR, INFO, or DEBUG)
   - Publishes the message with the severity as the routing key
   - Waits for broker confirmation before shutting down

2. **Consumer** (`recieve_logs_direct.js`):
   - Creates an auto-generated exclusive queue
   - Binds the queue to the direct exchange with specific routing keys (severity levels)
   - Only receives messages whose routing key matches the bindings
   - Processes messages immediately with `noAck: true` (no acknowledgments required)

## Key Concepts

- **Direct Exchange**: Only routes messages to queues whose binding key matches the message routing key exactly
- **Routing Key**: A string label attached to each message (e.g., "ERROR", "INFO", "DEBUG")
- **Binding**: Connects a queue to an exchange with a specific routing key pattern
- **Exclusive Queue**: Auto-generated queue that exists only for the lifetime of its connection

## References

- [RabbitMQ Tutorials - Routing (Tutorial 4)](https://www.rabbitmq.com/tutorials/tutorial-four-javascript)
