const path = require('node:path');
const { createLogger, transports, format } = require('winston');
require('winston-mongodb');

const loggerTransports = [
  new transports.Console({ format: format.simple() }),
  new transports.File({
    filename: path.join(__dirname, '..', 'info.log'),
    format: format.combine(format.timestamp(), format.json()),
  }),
];
if (process.env.MONGODB_URL) {
  const mongo = new transports.MongoDB({
    level: 'error',
    db: process.env.MONGODB_URL,
    collection: 'MongoDB Errors',
    format: format.combine(format.timestamp(), format.json()),
  });
  mongo.on('error', () => console.error('MONGODB_URL logging connection failed'));
  loggerTransports.push(mongo);
}
module.exports = createLogger({ transports: loggerTransports });
