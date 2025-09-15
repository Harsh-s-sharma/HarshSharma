#!/usr/bin/env node

const { execSync } = require('child_process');
const readline = require('readline');
const fs = require('fs');
const path = require('path');

// Create readline interface for user input
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

// Check if netlify-cli is installed
const checkNetlifyCLI = () => {
  try {
    execSync('npx netlify --version', { stdio: 'ignore' });
    return true;
  } catch (error) {
    return false;
  }
};

// Main deployment function
const deployToNetlify = async () => {
  console.log('\n🚀 Preparing to deploy your website to Netlify...\n');
  
  // Check if netlify.toml exists
  if (!fs.existsSync(path.join(__dirname, 'netlify.toml'))) {
    console.error('❌ netlify.toml file not found. Please make sure it exists in the project root.');
    process.exit(1);
  }

  // Check if Netlify CLI is available
  if (!checkNetlifyCLI()) {
    console.log('📦 Installing Netlify CLI...');
    try {
      execSync('npm install netlify-cli --no-save', { stdio: 'inherit' });
    } catch (error) {
      console.error('❌ Failed to install Netlify CLI:', error.message);
      process.exit(1);
    }
  }

  // Ask if user wants to optimize the site before deployment
  rl.question('Do you want to optimize the site before deployment? (y/n): ', (answer) => {
    if (answer.toLowerCase() === 'y') {
      console.log('\n🔧 Optimizing site...');
      try {
        execSync('npm run optimize', { stdio: 'inherit' });
        console.log('✅ Optimization complete!');
      } catch (error) {
        console.warn('⚠️ Optimization failed, but continuing with deployment:', error.message);
      }
    }

    // Deploy to Netlify
    console.log('\n🌐 Deploying to Netlify...');
    try {
      // Deploy the site
      execSync('npx netlify deploy --prod', { stdio: 'inherit' });
      console.log('\n✅ Deployment complete! Your site is now live on Netlify.');
      console.log('\n📝 Note: You can find your site URL in the Netlify output above.');
    } catch (error) {
      console.error('❌ Deployment failed:', error.message);
      process.exit(1);
    } finally {
      rl.close();
    }
  });
};

// Run the deployment function
deployToNetlify();