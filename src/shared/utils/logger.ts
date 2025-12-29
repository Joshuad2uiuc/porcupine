/**
 * Structured Logging System
 *
 * This module provides a comprehensive, structured logging system with
 * multiple log levels, contextual information, and configurable outputs.
 */

import { LOGGER_FLUSH_INTERVAL_MS, LOGGER_MAX_BUFFER_SIZE, LOGGER_MAX_LOG_ENTRIES, LOGGER_CLEANUP_INTERVAL_MS, LOGGER_CLEANUP_AGE_MS } from '../constants/api';

// Log Levels
export enum LogLevel {
  DEBUG = 0,
  INFO = 1,
  WARN = 2,
  // eslint-disable-next-line no-magic-numbers
  ERROR = 3,
  // eslint-disable-next-line no-magic-numbers
  FATAL = 4,
}

// Logger formatting constants
const LOG_LEVEL_NAME_PADDING = 5; // Padding width for log level names in console output

// Log Entry Interface
export interface LogEntry {
  timestamp: string;
  level: LogLevel;
  levelName: string;
  message: string;
  context?: string;
  metadata?: Record<string, unknown>;
  error?: {
    name: string;
    message: string;
    stack?: string;
  };
  correlationId?: string;
  userId?: string;
  sessionId?: string;
  requestId?: string;
  component?: string;
  action?: string;
  tags?: string[];
}

// Logger Configuration
export interface LoggerConfig {
  level: LogLevel;
  includeStackTrace: boolean;
  enableConsoleOutput: boolean;
  enableRemoteLogging: boolean;
  maxLogEntries: number;
  remoteEndpoint?: string;
  contextFields: string[];
  sensitiveFields: string[];
}

// Log Transport Interface
export interface LogTransport {
  name: string;
  log(entry: LogEntry): void | Promise<void>;
}

// Console Transport
class ConsoleTransport implements LogTransport {
  name = 'console';

  log(entry: LogEntry): void {
    const color = this.getLogLevelColor(entry.level);
    const emoji = this.getLogLevelEmoji(entry.level);

    const timestamp = entry.timestamp;
    const level = entry.levelName.padEnd(LOG_LEVEL_NAME_PADDING);
    const context = entry.context ? `[${entry.context}]` : '';
    const message = entry.message;

    const logLine = `${emoji} ${timestamp} ${level} ${context} ${message}`;

    if (entry.level >= LogLevel.ERROR && entry.error?.stack) {
      console.error(`%c${logLine}`, `color: ${color}`, '\n', entry.error.stack);
    } else if (entry.level >= LogLevel.WARN) {
      console.warn(`%c${logLine}`, `color: ${color}`, entry.metadata ?? '');
    } else {
      // Debug and info logs suppressed - use console.warn/error for important logs
      console.warn(`%c${logLine}`, `color: ${color}`, entry.metadata ?? '');
    }
  }

  private getLogLevelColor(level: LogLevel): string {
    switch (level) {
      case LogLevel.DEBUG: return '#6B7280'; // gray
      case LogLevel.INFO: return '#3B82F6'; // blue
      case LogLevel.WARN: return '#F59E0B'; // yellow
      case LogLevel.ERROR: return '#EF4444'; // red
      case LogLevel.FATAL: return '#7C2D12'; // dark red
      default: return '#000000';
    }
  }

  private getLogLevelEmoji(level: LogLevel): string {
    switch (level) {
      case LogLevel.DEBUG: return '🔍';
      case LogLevel.INFO: return 'ℹ️';
      case LogLevel.WARN: return '⚠️';
      case LogLevel.ERROR: return '❌';
      case LogLevel.FATAL: return '💀';
      default: return '📝';
    }
  }
}

// Remote Transport (for production logging)
class RemoteTransport implements LogTransport {
  name = 'remote';
  private readonly endpoint: string;
  private buffer: LogEntry[] = [];
  private readonly flushInterval: number = LOGGER_FLUSH_INTERVAL_MS;
  private readonly maxBufferSize: number = LOGGER_MAX_BUFFER_SIZE;

  constructor(endpoint: string) {
    this.endpoint = endpoint;
    this.startBatchFlush();
  }

  log(entry: LogEntry): void {
    this.buffer.push(entry);

    if (this.buffer.length >= this.maxBufferSize) {
      this.flush().catch(() => {
        // Intentionally ignore flush errors
      });
    }
  }

  private async flush(): Promise<void> {
    if (this.buffer.length === 0) {return;}

    const logs = [...this.buffer];
    this.buffer = [];

    await fetch(this.endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ logs }),
    });
  }

  private startBatchFlush(): void {
    setInterval(() => {
      this.flush().catch(() => {
        // Intentionally ignore flush errors
      });
    }, this.flushInterval);
  }
}

// Main Logger Class
class StructuredLogger {
  private config: LoggerConfig;
  private transports: LogTransport[] = [];
  private logEntries: LogEntry[] = [];
  private readonly contextStack: string[] = [];
  private correlationId: string | null = null;
  private userId: string | null = null;
  private sessionId: string | null = null;

  constructor(config: Partial<LoggerConfig> = {}) {
    this.config = {
      level: LogLevel.INFO,
      includeStackTrace: true,
      enableConsoleOutput: true,
      enableRemoteLogging: false,
      maxLogEntries: LOGGER_MAX_LOG_ENTRIES,
      contextFields: ['component', 'action', 'userId', 'sessionId'],
      sensitiveFields: ['password', 'token', 'secret', 'apiKey'],
      ...config,
    };

    this.initializeTransports();
    this.startCleanup();
  }

  private initializeTransports(): void {
    if (this.config.enableConsoleOutput) {
      this.addTransport(new ConsoleTransport());
    }

    if (this.config.enableRemoteLogging && this.config.remoteEndpoint) {
      this.addTransport(new RemoteTransport(this.config.remoteEndpoint));
    }
  }

  // Transport Management
  addTransport(transport: LogTransport): void {
    this.transports.push(transport);
  }

  removeTransport(name: string): void {
    this.transports = this.transports.filter(t => t.name !== name);
  }

  // Context Management
  setCorrelationId(id: string): void {
    this.correlationId = id;
  }

  setUserId(id: string): void {
    this.userId = id;
  }

  setSessionId(id: string): void {
    this.sessionId = id;
  }

  pushContext(context: string): void {
    this.contextStack.push(context);
  }

  popContext(): void {
    this.contextStack.pop();
  }

  withContext<T>(context: string, fn: () => T): T {
    this.pushContext(context);
    const result = fn();
    this.popContext();
    return result;
  }

  async withContextAsync<T>(context: string, fn: () => Promise<T>): Promise<T> {
    this.pushContext(context);
    const result = await fn();
    this.popContext();
    return result;
  }

  // Core Logging Methods
  debug(message: string, metadata?: Record<string, unknown>): void {
    this.log(LogLevel.DEBUG, message, metadata);
  }

  info(message: string, metadata?: Record<string, unknown>): void {
    this.log(LogLevel.INFO, message, metadata);
  }

  warn(message: string, metadata?: Record<string, unknown>): void {
    this.log(LogLevel.WARN, message, metadata);
  }

  error(message: string, error?: Error, metadata?: Record<string, unknown>): void {
    this.log(LogLevel.ERROR, message, metadata, error);
  }

  fatal(message: string, error?: Error, metadata?: Record<string, unknown>): void {
    this.log(LogLevel.FATAL, message, metadata, error);
  }


  // Structured Event Logging
  event(name: string, data?: Record<string, unknown>): void {
    this.info(`Event: ${name}`, { event: name, ...data, tags: ['event'] });
  }


  audit(action: string, resource?: string, metadata?: Record<string, unknown>): void {
    this.info(`Audit: ${action}`, {
      audit: true,
      action,
      resource,
      ...metadata,
      tags: ['audit'],
    });
  }

  // Security Logging
  security(event: string, metadata?: Record<string, unknown>): void {
    this.warn(`Security: ${event}`, {
      security: true,
      event,
      ...metadata,
      tags: ['security'],
    });
  }

  // Main Log Method
  private log(
    level: LogLevel,
    message: string,
    metadata?: Record<string, unknown>,
    error?: Error
  ): void {
    // Check if log level meets threshold
    if (level < this.config.level) {return;}

    // Create log entry
    const levelName = Object.keys(LogLevel).find(k => LogLevel[k as keyof typeof LogLevel] === level) ?? 'UNKNOWN';
    const contextValue = this.contextStack.join(' > ');
    const sanitizedMetadata = this.sanitizeMetadata(metadata);
    const entry: LogEntry = {
      timestamp: new Date().toISOString(),
      level,
      levelName,
      message,
      ...(contextValue && { context: contextValue }),
      ...(sanitizedMetadata && { metadata: sanitizedMetadata }),
      ...(this.correlationId && { correlationId: this.correlationId }),
      ...(this.userId && { userId: this.userId }),
      ...(this.sessionId && { sessionId: this.sessionId }),
      ...(metadata && typeof metadata === 'object' && 'tags' in metadata && Array.isArray(metadata.tags) && { tags: metadata.tags as string[] }),
    };

    // Add error information
    if (error) {
      entry.error = {
        name: error.name,
        message: error.message,
        ...(this.config.includeStackTrace && error.stack && { stack: error.stack }),
      };
    }

    // Store log entry
    this.logEntries.push(entry);
    this.enforceMaxEntries();

    // Send to transports
    this.transports.forEach(transport => {
      const result = transport.log(entry);
      if (result instanceof Promise) {
        result.catch(() => {
          // Ignore transport errors
        });
      }
    });
  }

  private sanitizeMetadata(metadata?: Record<string, unknown>): Record<string, unknown> | null {
    if (!metadata) {return null;}

    const sanitized: Record<string, unknown> = {};

    for (const [key, value] of Object.entries(metadata)) {
      if (this.config.sensitiveFields.includes(key.toLowerCase())) {
        // eslint-disable-next-line security/detect-object-injection
        sanitized[key] = '[REDACTED]';
      } else if (typeof value === 'object' && value !== null) {
        // Recursively sanitize nested objects
        // eslint-disable-next-line security/detect-object-injection
        sanitized[key] = this.sanitizeNestedObject(value);
      } else {
        // eslint-disable-next-line security/detect-object-injection
        sanitized[key] = value;
      }
    }

    return sanitized;
  }

  private sanitizeNestedObject(obj: unknown): unknown {
    if (Array.isArray(obj)) {
      return obj.map(item =>
        typeof item === 'object' ? this.sanitizeNestedObject(item) : item
      );
    }

    if (typeof obj === 'object' && obj !== null) {
      const sanitized: Record<string, unknown> = {};
      for (const [key, value] of Object.entries(obj)) {
        if (this.config.sensitiveFields.includes(key.toLowerCase())) {
          // eslint-disable-next-line security/detect-object-injection
          sanitized[key] = '[REDACTED]';
        } else if (typeof value === 'object') {
          // eslint-disable-next-line security/detect-object-injection
          sanitized[key] = this.sanitizeNestedObject(value);
        } else {
          // eslint-disable-next-line security/detect-object-injection
          sanitized[key] = value;
        }
      }
      return sanitized;
    }

    return obj;
  }

  private enforceMaxEntries(): void {
    if (this.logEntries.length > this.config.maxLogEntries) {
      this.logEntries = this.logEntries.slice(-this.config.maxLogEntries);
    }
  }

  private startCleanup(): void {
    // Clean up old entries every 10 minutes
    setInterval(() => {
      const twoHoursAgo = new Date(Date.now() - LOGGER_CLEANUP_AGE_MS).toISOString();
      this.logEntries = this.logEntries.filter(entry => entry.timestamp > twoHoursAgo);
    }, LOGGER_CLEANUP_INTERVAL_MS);
  }

  // Query and Export Methods
  getLogs(filter?: {
    level?: LogLevel;
    context?: string;
    timeRange?: { start: string; end: string };
    tags?: string[];
    limit?: number;
  }): LogEntry[] {
    let logs = [...this.logEntries];

    if (filter) {
      if (filter.level != null) {
        const filterLevel = filter.level;
        logs = logs.filter(log => log.level >= filterLevel);
      }

      if (filter.context) {
        const filterContext = filter.context;
        logs = logs.filter(log => log.context?.includes(filterContext));
      }

      if (filter.timeRange) {
        const timeRange = filter.timeRange;
        logs = logs.filter(log =>
          log.timestamp >= timeRange.start &&
          log.timestamp <= timeRange.end
        );
      }

      if (filter.tags && filter.tags.length > 0) {
        const filterTags = filter.tags;
        logs = logs.filter(log =>
          filterTags.some(tag => log.tags?.includes(tag))
        );
      }

      if (filter.limit) {
        logs = logs.slice(0, filter.limit);
      }
    }

    return logs.sort((a, b) => b.timestamp.localeCompare(a.timestamp));
  }

  getLogStatistics(): {
    totalLogs: number;
    byLevel: Record<string, number>;
    errorRate: number;
    topContexts: Array<{ context: string; count: number }>;
    recentErrors: LogEntry[];
  } {
    const byLevel: Record<string, number> = {};
    const contextCounts: Record<string, number> = {};
    let errorCount = 0;

    this.logEntries.forEach(log => {
      const levelName = Object.keys(LogLevel).find(k => LogLevel[k as keyof typeof LogLevel] === log.level) ?? 'UNKNOWN';
      // eslint-disable-next-line security/detect-object-injection
      byLevel[levelName] = (byLevel[levelName] ?? 0) + 1;

      if (log.level >= LogLevel.ERROR) {
        errorCount += 1;
      }

      if (log.context) {
        contextCounts[log.context] = (contextCounts[log.context] ?? 0) + 1;
      }
    });

    const topContexts = Object.entries(contextCounts)
      .map(([context, count]) => ({ context, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    const recentErrors = this.logEntries
      .filter(log => log.level >= LogLevel.ERROR)
      .sort((a, b) => b.timestamp.localeCompare(a.timestamp))
      .slice(0, 10);

    return {
      totalLogs: this.logEntries.length,
      byLevel,
      errorRate: this.logEntries.length > 0 ? errorCount / this.logEntries.length : 0,
      topContexts,
      recentErrors,
    };
  }

  exportLogs(): string {
    return JSON.stringify({
      timestamp: new Date().toISOString(),
      statistics: this.getLogStatistics(),
      logs: this.logEntries,
    }, null, 2);
  }

  clear(): void {
    this.logEntries = [];
  }

  // Configuration Updates
  setLevel(level: LogLevel): void {
    this.config.level = level;
  }

  updateConfig(updates: Partial<LoggerConfig>): void {
    this.config = { ...this.config, ...updates };
  }
}

// Create default logger instance
const defaultConfig: Partial<LoggerConfig> = {
  level: process.env.NODE_ENV === 'production' ? LogLevel.INFO : LogLevel.DEBUG,
  enableRemoteLogging: process.env.NODE_ENV === 'production',
  remoteEndpoint: process.env.LOG_ENDPOINT,
};

export const logger = new StructuredLogger(defaultConfig);

// Convenience exports
export const log = logger;
export default logger;

// Factory function for creating new logger instances
export const createLogger = (config?: Partial<LoggerConfig>) =>
  new StructuredLogger(config);
