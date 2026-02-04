const fs = require('fs');
const path = require('path');

const logFilePath = path.join(__dirname, '../logs/integration.log');

const getTimestamp = () => new Date().toISOString();

const formatMessage = (level, message, meta = {}) => {
  return `[${getTimestamp()}] [${level}] ${message} ${Object.keys(meta).length ? JSON.stringify(meta) : ''}\n`;
};

const logger = {
  info: (message, meta) => {
    const logMsg = formatMessage('INFO', message, meta);
    console.log(logMsg.trim());
    fs.appendFileSync(logFilePath, logMsg);
  },
  error: (message, meta) => {
    const logMsg = formatMessage('ERROR', message, meta);
    console.error(logMsg.trim());
    fs.appendFileSync(logFilePath, logMsg);
  },
  warn: (message, meta) => {
    const logMsg = formatMessage('WARN', message, meta);
    console.warn(logMsg.trim());
    fs.appendFileSync(logFilePath, logMsg);
  }
};

module.exports = logger;
