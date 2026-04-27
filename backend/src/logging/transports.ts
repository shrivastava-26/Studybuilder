import winston from 'winston';
import DailyRotateFile from 'winston-daily-rotate-file';
import path from 'path';

const LOG_DIR = path.resolve(process.cwd(), 'logs');
const isProd  = process.env.NODE_ENV === 'production';

const REDACT_KEYS = new Set(['password', 'token', 'authorization', 'secret', 'cookie', 'jwt']);

const redactSensitive = winston.format((info) => {
  const redact = (obj: Record<string, unknown>) => {
    for (const key of Object.keys(obj)) {
      if (REDACT_KEYS.has(key.toLowerCase())) {
        obj[key] = '[REDACTED]';
      } else if (obj[key] && typeof obj[key] === 'object') {
        redact(obj[key] as Record<string, unknown>);
      }
    }
  };
  redact(info as unknown as Record<string, unknown>);
  return info;
});

const jsonFormat = winston.format.combine(
  redactSensitive(),
  winston.format.timestamp(),
  winston.format.errors({ stack: true }),
  winston.format.json(),
);

const prettyFormat = winston.format.combine(
  redactSensitive(),
  winston.format.colorize(),
  winston.format.timestamp({ format: 'HH:mm:ss' }),
  winston.format.printf(({ timestamp, level, message, requestId, ...rest }) => {
    const rid  = requestId ? ` [${requestId}]` : '';
    const meta = Object.keys(rest).length ? ` ${JSON.stringify(rest)}` : '';
    return `${timestamp} ${level}${rid}: ${message}${meta}`;
  }),
);

const rotateOpts = (filename: string): DailyRotateFile.DailyRotateFileTransportOptions => ({
  dirname:       LOG_DIR,
  filename:      `${filename}-%DATE%.log`,
  datePattern:   'YYYY-MM-DD',
  maxFiles:      '30d',
  maxSize:       '20m',
  zippedArchive: true,
  format:        jsonFormat,
});

export const transports = {
  console: new winston.transports.Console({
    level:  isProd ? 'warn' : 'debug',
    format: isProd ? jsonFormat : prettyFormat,
  }),
  app: new DailyRotateFile({ ...rotateOpts('app'),   level: 'info'  }),
  err: new DailyRotateFile({ ...rotateOpts('error'), level: 'error' }),
  http: new DailyRotateFile({ ...rotateOpts('http'), level: 'http'  }),
};
