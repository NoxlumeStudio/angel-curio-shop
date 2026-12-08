const express = require('express');
const path = require('path');

const app = express();
const rawPort = Number(process.env.PORT);
const nginxPort = Number(process.env.NGINX_PORT);
const defaultPort = Number(process.env.DEFAULT_APP_PORT) || 3000;
const PORT = rawPort && rawPort !== nginxPort ? rawPort : defaultPort;
const HOST = '0.0.0.0';

app.use(express.static(path.join(__dirname)));

const server = app.listen(PORT, HOST, () => {
  console.log(`Server listening on http://${HOST}:${PORT}`);
});

function shutdown() {
  server.close(() => process.exit(0));
}

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
