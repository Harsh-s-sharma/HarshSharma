#!/usr/bin/env node

/**
 * Global Runner Script for Harsh Sharma QA Portfolio
 * Usage: node run.js [environment]
 * 
 * @param {string} environment - dev, prod, or default
 */

const { exec } = require('child_process');
const path = require('path');

const args = process.argv.slice(2);
const env = args[0] || 'default';

const commands = {
  default: 'npm start',
  dev: 'npm run dev',
  prod: 'npm run serve:prod',
  global: 'npm run global',
  'global:dev': 'npm run global:dev',
  'global:prod': 'npm run global:prod'
};

const command = commands[env] || commands.default;

console.log(`🚀 Starting Harsh Sharma QA Portfolio in ${env} mode...`);
console.log(`📡 Running: ${command}`);

const child = exec(command, { 
  cwd: __dirname,
  stdio: 'inherit'
});

child.stdout?.on('data', (data) => {
  console.log(data.toString());
});

child.stderr?.on('data', (data) => {
  console.error(data.toString());
});

child.on('close', (code) => {
  console.log(`\n✅ Server stopped with code ${code}`);
});

// Handle graceful shutdown
process.on('SIGINT', () => {
  console.log('\n🛑 Shutting down gracefully...');
  child.kill('SIGINT');
});

process.on('SIGTERM', () => {
  console.log('\n🛑 Shutting down gracefully...');
  child.kill('SIGTERM');
});