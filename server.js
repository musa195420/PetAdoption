const { validateEnvironment } = require('./config/environment');

try {
  const { port, host } = validateEnvironment();
  const app = require('./app');
  const server = require('node:http').createServer(app);
  const { Server } = require('socket.io');
  const io = new Server(server, { cors: { origin: '*' } });
  require('./socket').initSocket(io);
  server.listen(port, host, () => {
    console.log(`Backend ready: http://${host}:${port}/api`);
  });
  server.on('error', error => {
    console.error(`Backend failed to listen (${error.code || 'unknown'})`);
    process.exitCode = 1;
  });
  for (const signal of ['SIGINT', 'SIGTERM']) {
    process.on(signal, () => {
      io.close(() => server.close(() => process.exit(0)));
      setTimeout(() => process.exit(1), 5000).unref();
    });
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
