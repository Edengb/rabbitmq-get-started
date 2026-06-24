# RabbitMQ Get Started

Producer and consumer setup with **Principle of Least Privilege (PoLP)** security model.

### Publish/Subscribe Pattern

A **Publish/Subscribe** pattern enables one-to-many message distribution where:
- **Publishers** send messages to an exchange (not directly to a queue)
- **Exchanges** route messages to multiple queues based on binding rules
- **Subscribers** create exclusive queues bound to the exchange to receive all (or filtered) messages
- Each subscriber receives a copy of every message (or subset based on routing)

This is useful for broadcasting notifications, logging systems, event streaming, and decoupling multiple services.

## Setup

Start RabbitMQ container (see [containerized-rabbitmq/README.md](containerized-rabbitmq/README.md)):

### Create Exchange & Users

```bash
# Create exchange for fanout routing
rabbitmqadmin declare exchange name="logs.fanout" type="fanout"

# Create publisher user - can only publish to logs.fanout exchange
rabbitmqctl add_user pub_user 'pub-password'
rabbitmqctl set_permissions -p / pub_user "" "^logs\.fanout$" ""

# Create consumer user - can create/consume from auto-generated queues and bind to logs.fanout
rabbitmqctl add_user sub_user 'sub-password'
rabbitmqctl set_permissions -p / sub_user "^amq\.gen-.*$" "^amq\.gen-.*$" "^(amq\.gen-.*|logs\.fanout)$"
```

### Manage Exchanges & Bindings (CLI Reference)

```bash
# List exchanges
rabbitmqctl list_exchanges

# List bindings
rabbitmqctl list_bindings

# Declare exchange
rabbitmqadmin declare exchange name="logs.fanout" type="fanout"

# Create binding between exchange and queue
rabbitmqadmin declare binding source="logs.fanout" destination_type="queue" destination="log_queue" routing_key="log_queue"

# Delete exchange
rabbitmqadmin delete exchange name="logs.fanout"

# Delete binding
rabbitmqadmin delete binding source="logs.fanout" destination_type="queue" destination="log_queue" properties_key="log_queue"
```

### Important Binding Rules & Exclusive Queues

**The Default Exchange:**
- By default, new queues have an implicit binding to the default exchange (where the source is `""`). This specific binding is globally immutable—nobody can manually delete it.

**Exclusive Queues:**
- When a consumer creates an exclusive queue (`exclusive: true`), that queue is locked to that specific TCP connection
- To clean up bindings on an exclusive queue, simply close the connection
- RabbitMQ will automatically delete the queue and all its associated bindings
- This is essential for ephemeral subscriber queues that should not persist beyond a consumer session

### Node.js Graceful Shutdown

To ensure exclusive queues are cleaned up properly, the Node.js consumer must gracefully handle connection closing.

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
  "^(amq\.gen-.*|logs\.fanout)$"
```

This breaks down as:
- **Configure** (`^amq\.gen-.*$`): Allows creating the random queue
- **Read** (`^^(amq\.gen-.*|logs\.fanout)$`): Allows reading the exchange to create the binding
- **Write** (`^amq\.gen-.*$`): Allows configuring the queue and acting as a binding destination

## Environment Variables

See [src/.env](src/.env):

```env
#Secrets must come from a VAULT!
producer_user='pub_user'
producer_pass='pub-password'

#Secrets must come from a VAULT!
consumer_user= 'sub_user'
consumer_pass='sub-password'

broker_connection_string='amqp://localhost:5672'
queue_name=''
exchange_name='logs.fanout'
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

- [RabbitMQ Tutorials - Publish/Subscribe (Tutorial 3)](https://www.rabbitmq.com/tutorials/tutorial-three-javascript)
