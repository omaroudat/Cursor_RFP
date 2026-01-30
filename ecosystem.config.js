/**
 * PM2 Ecosystem Configuration
 * Manages the Next.js application process in production
 */

module.exports = {
  apps: [
    {
      name: 'rfp-evaluator-ksa',
      script: 'npm',
      args: 'start',
      cwd: process.cwd(),
      instances: 1, // Set to 'max' for clustering (requires PM2 Plus or self-hosted monitoring)
      exec_mode: 'fork', // Use 'cluster' for load balancing (requires app changes)
      watch: false, // Set to true for auto-restart on file changes (development only)
      max_memory_restart: '1G', // Restart if memory exceeds 1GB
      env: {
        NODE_ENV: 'production',
        PORT: 3000,
      },
      // Logging configuration
      error_file: './logs/err.log',
      out_file: './logs/out.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      merge_logs: true,
      
      // Automatic restart configuration
      autorestart: true,
      max_restarts: 10,
      min_uptime: '10s',
      
      // Graceful shutdown
      kill_timeout: 5000,
      wait_ready: true,
      listen_timeout: 10000,
      
      // Environment variables (override with .env.local)
      env_production: {
        NODE_ENV: 'production',
        PORT: 3000,
      },
    },
  ],
};
