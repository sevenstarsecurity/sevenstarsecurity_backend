/* eslint-disable */
const { mkdirSync, existsSync } = require("fs");

// Ensure logs directory exists
if (!existsSync("./logs")) {
  mkdirSync("./logs", { recursive: true });
}

// Load environment variables
require("dotenv/config");

// Start the application
require("./dist/server.js");
