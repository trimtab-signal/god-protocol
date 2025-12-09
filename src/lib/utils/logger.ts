/**
 * PRODUCTION LOGGING UTILITY
 * 
 * Structured logging for production readiness.
 * Supports different log levels and can be extended with error tracking services.
 */

export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

interface LogContext {
  [key: string]: unknown;
}

class Logger {
  private logLevel: LogLevel;
  private enabled: boolean;

  constructor() {
    // Check config for logging settings
    const isDev = process.env.NODE_ENV === 'development';
    this.enabled = isDev || (typeof window !== 'undefined' && (window as any).__GOD_ENABLE_LOGGING !== false);
    this.logLevel = (process.env.NEXT_PUBLIC_LOG_LEVEL as LogLevel) || (isDev ? 'debug' : 'info');
  }

  private shouldLog(level: LogLevel): boolean {
    if (!this.enabled) return false;
    
    const levels: LogLevel[] = ['debug', 'info', 'warn', 'error'];
    const currentIndex = levels.indexOf(this.logLevel);
    const messageIndex = levels.indexOf(level);
    
    return messageIndex >= currentIndex;
  }

  private formatMessage(level: LogLevel, message: string, context?: LogContext): string {
    const timestamp = new Date().toISOString();
    const contextStr = context ? ` ${JSON.stringify(context)}` : '';
    return `[${timestamp}] [${level.toUpperCase()}] ${message}${contextStr}`;
  }

  private log(level: LogLevel, message: string, context?: LogContext, error?: Error) {
    if (!this.shouldLog(level)) return;

    const formatted = this.formatMessage(level, message, context);
    
    // Use appropriate console method
    switch (level) {
      case 'debug':
        console.debug(formatted);
        break;
      case 'info':
        console.info(formatted);
        break;
      case 'warn':
        console.warn(formatted);
        break;
      case 'error':
        console.error(formatted, error || '');
        break;
    }

    // Report errors to external service if available
    if (level === 'error' && typeof window !== 'undefined') {
      // @ts-ignore
      window.reportError?.(error || new Error(message));
    }
  }

  debug(message: string, context?: LogContext) {
    this.log('debug', message, context);
  }

  info(message: string, context?: LogContext) {
    this.log('info', message, context);
  }

  warn(message: string, context?: LogContext) {
    this.log('warn', message, context);
  }

  error(message: string, error?: Error, context?: LogContext) {
    this.log('error', message, context, error);
  }

  // Convenience methods for common scenarios
  logOnboardingStep(step: string, success: boolean, context?: LogContext) {
    const message = `Onboarding step: ${step} - ${success ? 'SUCCESS' : 'FAILED'}`;
    if (success) {
      this.info(message, context);
    } else {
      this.error(message, undefined, context);
    }
  }

  logFileOperation(operation: string, fileName: string, success: boolean, context?: LogContext) {
    const message = `File ${operation}: ${fileName} - ${success ? 'SUCCESS' : 'FAILED'}`;
    if (success) {
      this.info(message, context);
    } else {
      this.error(message, undefined, context);
    }
  }

  logSyncEvent(event: string, success: boolean, context?: LogContext) {
    const message = `Sync event: ${event} - ${success ? 'SUCCESS' : 'FAILED'}`;
    if (success) {
      this.info(message, context);
    } else {
      this.error(message, undefined, context);
    }
  }

  logPerformance(operation: string, duration: number, context?: LogContext) {
    this.debug(`Performance: ${operation} took ${duration}ms`, context);
  }
}

// Singleton instance
export const logger = new Logger();
