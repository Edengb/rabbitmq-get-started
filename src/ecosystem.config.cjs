module.exports = {
  apps: [
    {
      name: "orange-consumer-1",
      script: "recieve_logs_topic.js",
      node_args: "--env-file=.env",
      env: { topics: ["*.ORANGE.*"] },
    },
    {
      name: "slow-rabbit-consumer-2",
      script: "recieve_logs_topic.js",
      node_args: "--env-file=.env",
      env: { topics: ["*.*.RABBIT", "SLOW.#"] },
    },
    {
      name: "fox-consumer-3",
      script: "recieve_logs_topic.js",
      node_args: "--env-file=.env",
      env: { topics: ["#.FOX"] },
    },
    {
      name: "elephant-consumer-4",
      script: "recieve_logs_topic.js",
      node_args: "--env-file=.env",
      env: { topics: ["#.ELEPHANT"] },
    }
  ]
};