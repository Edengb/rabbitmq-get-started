# RabbitMQ Sandbox Environment

A lightweight, containerized RabbitMQ sandbox optimized for development, debugging, and testing. This setup uses the official production-ready RabbitMQ image with the Management Web UI pre-integrated and persistent storage configured.

## Architecture & Communication Flow

The host application connects directly to the broker via the AMQP port, while you can monitor queues, connections, and performance metrics via the Management UI on your host browser.

## Setup & Configuration

### 1. File Structure
Ensure your project directory contains the following layout:
```text
.
├── Dockerfile
├── docker-compose.yml
└── README.md
```

## 2. Service Credentials

Default administrative credentials are configured within the environment variables block:

* Username: admin

* Password: admin


## 3. Boot the Environment
Build and start the container as a detached background service:

`docker compose up -d --build`


## 4. Verify Status
Check that the container is up and running:

`docker compose ps`

## 5. Opening an Interactive Bash Shell
To enter the container and work directly with the internal Linux environment:

`docker compose exec -it rabbitmq-sandbox /bin/bash`

## 6. Using `rabbitmqctl` (Broker Administration)
Run diagnostic commands or modify broker states right from your host terminal:

```bash
# Check overall health and status parameters
rabbitmqctl status

# List all active message queues
rabbitmqctl list_queues

# List existing virtual hosts
rabbitmqctl list_vhosts
```

