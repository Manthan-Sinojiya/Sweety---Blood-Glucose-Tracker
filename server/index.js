// index.js – Server entrypoint with graceful shutdown
require('dotenv').config();
const env = require('./src/config/env');
const pool = require('./src/config/db');
const app = require('./src/app');

const server = app.listen(env.PORT, () => {
  console.log(`Sweety server running on http://localhost:${env.PORT}`);
});

function shutdown(signal) {
  console.log(`${signal} received, shutting down gracefully...`);
  server.close(async () => {
    await pool.end();
    process.exit(0);
  });
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
