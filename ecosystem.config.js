/* eslint-disable */
module.exports = {
  apps: [
    {
      name: "sevenstar-backend",
      script: "server.js",
      cwd: "/app",
      instances: "max",
      exec_mode: "cluster",
      env: {
        NODE_ENV: "production",
        PORT: 3000,
      },
      env_file: ".env",
      max_memory_restart: "1G",
      error_file: "./logs/pm2-error.log",
      out_file: "./logs/pm2-out.log",
      log_file: "./logs/pm2-combined.log",
      time: true,
      kill_timeout: 5000,
      listen_timeout: 5000,
      shutdown_with_message: true,
      max_restarts: 10,
      restart_delay: 4000,
      min_uptime: 10000,
    },
  ],
};
