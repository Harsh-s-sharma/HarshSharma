# Deployment Guide: Making Your Website Publicly Accessible

This guide provides multiple methods to make your website accessible from anywhere on the internet.

## Method 1: Temporary Public URL with Ngrok (Free)

Ngrok (version 3.23.2) creates a secure tunnel to your local web server and generates a public URL that anyone can access.

### Steps:

1. Start your local server:
   ```
   npm start
   ```

2. In a new terminal, run one of these commands:
   ```
   npm run tunnel          # Basic tunnel on port 3000
   ```
   or use the new helper script:
   ```
   npm run ngrok:start     # Start tunnel with helper script (auto-kills existing processes)
   npm run ngrok:start 8080 # Start tunnel on custom port
   npm run ngrok:version   # Check ngrok version
   npm run ngrok:update    # Update ngrok to latest version
   npm run ngrok:kill      # Kill all running ngrok processes (fixes ERR_NGROK_108)
   npm run ngrok           # Show all available commands
   ```

3. Copy the HTTPS URL provided by ngrok (looks like `https://xxxx-xxxx-xxxx.ngrok.io`)

4. Share this URL with anyone to access your website

**Note:** 
- The free version of ngrok provides a random URL that changes each time you restart ngrok
- Sessions expire after a few hours
- To update ngrok to the latest version: `npm install -g ngrok@latest`
- Check your current version with: `ngrok --version`
- The helper script will clearly display your public URL in the terminal

**Common Errors:**

- **ERR_NGROK_108**: "Your account is limited to 1 simultaneous ngrok agent session"
  - This happens when you already have ngrok running in another terminal
  - Fix with: `npm run ngrok:kill` to terminate all existing ngrok processes
  - Or manually: `taskkill /f /im ngrok.exe` (Windows) or `pkill -f ngrok` (Mac/Linux)

## Method 2: Deploy to Netlify (Free)

Netlify offers free hosting for static websites with a permanent URL.

### Steps:

1. Run the deployment script:
   ```
   npm run deploy:netlify
   ```

2. Follow the prompts in the terminal:
   - Log in to Netlify (you'll be asked to create an account if you don't have one)
   - Choose a site name (or use the auto-generated one)
   - Wait for deployment to complete

3. Once deployed, you'll receive a permanent URL (like `your-site-name.netlify.app`)

**Benefits:**
- Free SSL certificate
- Custom domain support
- Continuous deployment
- Global CDN

## Method 3: Deploy to GitHub Pages (Free)

If your project is on GitHub, you can use GitHub Pages for free hosting.

1. Push your code to a GitHub repository
2. Go to repository Settings > Pages
3. Select the branch to deploy (usually `main`)
4. Your site will be available at `https://yourusername.github.io/repository-name/`

## Method 4: Deploy to Firebase Hosting (Free Tier)

Firebase offers a generous free tier for hosting static websites.

1. Install Firebase CLI:
   ```
   npm install -g firebase-tools
   ```

2. Login to Firebase:
   ```
   firebase login
   ```

3. Initialize Firebase in your project:
   ```
   firebase init hosting
   ```

4. Deploy your site:
   ```
   firebase deploy --only hosting
   ```

5. Your site will be available at `https://your-project-id.web.app`

## Need Help?

If you encounter any issues with deployment, check the following:

- Make sure all dependencies are installed (`npm install`)
- Verify your server is running correctly locally
- Check for any errors in the console during deployment
- Ensure your `netlify.toml` file is correctly configured