/**
 * Ngrok Helper Script
 * 
 * This script helps manage ngrok versions and provides information about tunneling options.
 * Run with: node scripts/ngrok-helper.js
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

// Create scripts directory if it doesn't exist
const scriptsDir = path.join(__dirname);
if (!fs.existsSync(scriptsDir)) {
  fs.mkdirSync(scriptsDir, { recursive: true });
}

function runCommand(command) {
  try {
    return execSync(command, { encoding: 'utf8' });
  } catch (error) {
    console.error(`Error executing command: ${command}`);
    console.error(error.message);
    return null;
  }
}

function checkNgrokVersion() {
  try {
    const version = runCommand('ngrok --version');
    return version ? version.trim() : 'Ngrok not found';
  } catch (error) {
    return 'Ngrok not installed';
  }
}

function updateNgrok() {
  console.log('Updating ngrok to the latest version...');
  const result = runCommand('npm install -g ngrok@latest');
  console.log(result || 'Update completed');
  
  const newVersion = checkNgrokVersion();
  console.log(`Current ngrok version: ${newVersion}`);
}

function startTunnel(port = 3000) {
  console.log(`Starting ngrok tunnel on port ${port}...`);
  console.log('Press Ctrl+C to stop the tunnel');
  
  try {
    // First, check if ngrok is installed and get the version
    const ngrokVersion = checkNgrokVersion();
    console.log(`Using ngrok version: ${ngrokVersion}`);
    
    // Use the ngrok API directly instead of the command line
    const ngrok = require('ngrok');
    
    console.log('\nConnecting to ngrok...');
    console.log('-----------------------------------');
    
    // Start ngrok and get the URL
    (async function() {
      try {
        const url = await ngrok.connect({
          addr: port,
          onStatusChange: status => {
            console.log(`Ngrok Status: ${status}`);
          },
          onLogEvent: log => {
            if (log.includes('url=')) {
              console.log(log);
            }
          }
        });
        
        console.log('\n\n===== PUBLIC URL =====');
        console.log(url);
        console.log('=====================\n\n');
        
        console.log('Tunnel is active and running!');
        console.log('Press Ctrl+C to stop');
        
        // Keep the process running until interrupted
        process.on('SIGINT', async () => {
          console.log('\nShutting down ngrok tunnel...');
          await ngrok.kill();
          console.log('Tunnel closed');
          process.exit(0);
        });
      } catch (err) {
        console.error('Error starting ngrok:', err);
        process.exit(1);
      }
    })();
  } catch (error) {
    console.error('Failed to start ngrok:', error.message);
    console.log('\nTrying alternative method with direct command...');
    
    // Fallback to direct command if the API approach fails
    try {
      execSync(`ngrok http ${port}`, { stdio: 'inherit' });
    } catch (cmdError) {
      console.log('\nTunnel closed');
    }
  }
}

function killNgrokProcesses() {
  console.log('Checking for running ngrok processes...');
  
  try {
    // Check if any ngrok processes are running
    let runningProcesses;
    if (process.platform === 'win32') {
      runningProcesses = execSync('tasklist | findstr ngrok', { encoding: 'utf8' });
    } else {
      runningProcesses = execSync('ps aux | grep ngrok | grep -v grep', { encoding: 'utf8' });
    }
    
    if (runningProcesses && runningProcesses.trim()) {
      console.log('Found running ngrok processes:');
      console.log(runningProcesses);
      
      console.log('Terminating all ngrok processes...');
      if (process.platform === 'win32') {
        execSync('taskkill /f /im ngrok.exe', { encoding: 'utf8' });
      } else {
        execSync('pkill -f ngrok', { encoding: 'utf8' });
      }
      
      console.log('All ngrok processes have been terminated.');
      return true;
    } else {
      console.log('No running ngrok processes found.');
      return false;
    }
  } catch (error) {
    if (error.status === 1) {
      // No processes found (normal exit code for grep/findstr when no matches)
      console.log('No running ngrok processes found.');
      return false;
    } else {
      console.error('Error checking for ngrok processes:', error.message);
      return false;
    }
  }
}

function showHelp() {
  console.log(`
  Ngrok Helper - Manage your ngrok tunnels
  
  Available commands:
    node scripts/ngrok-helper.js version   - Check current ngrok version
    node scripts/ngrok-helper.js update    - Update ngrok to latest version
    node scripts/ngrok-helper.js start     - Start tunnel on default port (3000)
    node scripts/ngrok-helper.js start 8080 - Start tunnel on specified port
    node scripts/ngrok-helper.js kill      - Kill all running ngrok processes (fixes ERR_NGROK_108)
    node scripts/ngrok-helper.js help      - Show this help message
  
  Note: The free version of ngrok provides a random URL that changes each time
        you restart ngrok, and sessions expire after a few hours.
  
  Common Errors:
    ERR_NGROK_108 - Your account is limited to 1 simultaneous ngrok agent session.
                    Use 'kill' command to terminate existing sessions.
  `);
}

// Main execution
const args = process.argv.slice(2);
const command = args[0] || 'help';

switch (command) {
  case 'version':
    console.log(`Current ngrok version: ${checkNgrokVersion()}`);
    break;
  case 'update':
    updateNgrok();
    break;
  case 'start':
    // Check for existing processes and warn about ERR_NGROK_108
    const existingProcesses = killNgrokProcesses();
    if (existingProcesses) {
      console.log('\nPrevious ngrok processes were terminated to prevent ERR_NGROK_108 error.');
      console.log('Starting new tunnel in 2 seconds...');
      // Wait a moment for processes to fully terminate
      setTimeout(() => {
        const port = parseInt(args[1]) || 3000;
        startTunnel(port);
      }, 2000);
    } else {
      const port = parseInt(args[1]) || 3000;
      startTunnel(port);
    }
    break;
  case 'kill':
    killNgrokProcesses();
    break;
  case 'help':
  default:
    showHelp();
    break;
}