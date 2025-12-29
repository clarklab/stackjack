import express, { type Request, Response, NextFunction } from "express";
import { registerRoutes } from "./routes";
import { setupVite, serveStatic, log } from "./vite";
import { runStartupValidation } from "./startup-validation";
import { type Server } from "http";

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Set NODE_ENV properly for environment detection
if (!process.env.NODE_ENV) {
  process.env.NODE_ENV = 'production';
}
app.set('env', process.env.NODE_ENV);

app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;
  let capturedJsonResponse: Record<string, any> | undefined = undefined;

  const originalResJson = res.json;
  res.json = function (bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };

  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path.startsWith("/api")) {
      let logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }

      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "…";
      }

      log(logLine);
    }
  });

  next();
});

let server: Server;

// Global error handlers for unhandled promises and exceptions
process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
  gracefulShutdown('uncaughtException');
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
  gracefulShutdown('unhandledRejection');
});

// Graceful shutdown function
function gracefulShutdown(signal: string) {
  log(`Received ${signal}. Starting graceful shutdown...`);
  
  if (server) {
    server.close((err) => {
      if (err) {
        console.error('Error during server shutdown:', err);
        process.exit(1);
      }
      log('Server closed successfully');
      process.exit(0);
    });
    
    // Force shutdown after 10 seconds
    setTimeout(() => {
      console.error('Could not close connections in time, forcefully shutting down');
      process.exit(1);
    }, 10000);
  } else {
    process.exit(0);
  }
}

// Handle termination signals
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

async function startServer() {
  try {
    // Run environment validation before starting the server
    runStartupValidation();
    
    log(`Starting server in ${process.env.NODE_ENV} mode`);
    
    server = await registerRoutes(app);

    // Fixed error handling middleware - don't throw after sending response
    app.use((err: any, _req: Request, res: Response, next: NextFunction) => {
      const status = err.status || err.statusCode || 500;
      const message = err.message || "Internal Server Error";

      // Log the error
      console.error('Server error:', err);

      // Only send response if headers haven't been sent
      if (!res.headersSent) {
        res.status(status).json({ message });
      }
      
      // Don't throw the error - just log it and continue
    });

    // importantly only setup vite in development and after
    // setting up all the other routes so the catch-all route
    // doesn't interfere with the other routes
    if (process.env.NODE_ENV === "development") {
      await setupVite(app, server);
    } else {
      serveStatic(app);
    }

    // Enhanced Cloud Run configuration
    // Cloud Run requires binding to 0.0.0.0 and using PORT env var
    const port = parseInt(process.env.PORT || '5000', 10);
    const host = '0.0.0.0';
    
    // Validate port number
    if (isNaN(port) || port < 1 || port > 65535) {
      throw new Error(`Invalid port number: ${process.env.PORT}`);
    }

    await new Promise<void>((resolve, reject) => {
      const serverInstance = server.listen(port, host, () => {
        log(`Server successfully bound to ${host}:${port} in ${process.env.NODE_ENV} mode`);
        resolve();
      });
      
      serverInstance.on('error', (err: any) => {
        if (err.code === 'EADDRINUSE') {
          reject(new Error(`Port ${port} is already in use`));
        } else if (err.code === 'EACCES') {
          reject(new Error(`Permission denied for port ${port}`));
        } else {
          reject(err);
        }
      });
    });
    
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

// Start the server with proper error handling
startServer();
