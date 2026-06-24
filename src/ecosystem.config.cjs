module.exports = {
  apps: [
    {
      name: "consumer-1",
      script: "recieve_logs_direct.js",
      node_args: "--env-file=.env",
      env: { logLevels: ["DEBUG", "INFO"] },
    },
    {
      name: "consumer-2",
      script: "recieve_logs_direct.js",
      node_args: "--env-file=.env",
      env: { logLevels: ["DEBUG", "INFO"] },
    },
    {
      name: "consumer-3",
      script: "recieve_logs_direct.js",
      node_args: "--env-file=.env",
      env: { logLevels: ["ERROR"] },
    }
  ]
};