# HostGator Deployment Guide

This guide will help you deploy the RFP Evaluator KSA application on HostGator hosting.

## Prerequisites

- HostGator VPS or Dedicated Server (Node.js applications require VPS or higher)
- SSH access to your server
- Domain name configured to point to your HostGator server
- Node.js 18+ installed on the server

## Deployment Options

### Option 1: VPS/Dedicated Server (Recommended)

This option provides full control and is required for Next.js server-side rendering.

#### Step 1: Server Preparation

1. **SSH into your HostGator server:**
   ```bash
   ssh username@your-server-ip
   ```

2. **Install Node.js 18+ (if not already installed):**
   ```bash
   # Using NodeSource repository
   curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
   sudo apt-get install -y nodejs
   
   # Verify installation
   node --version
   npm --version
   ```

3. **Install PM2 (Process Manager):**
   ```bash
   sudo npm install -g pm2
   ```

#### Step 2: Upload Application Files

**Method A: Using Git (Recommended)**
```bash
# Navigate to your web directory
cd /home/username/public_html  # or your preferred directory

# Clone your repository (if using Git)
git clone https://github.com/your-org/rfp-evaluator-ksa.git
cd rfp-evaluator-ksa

# Or create the directory and upload files via SFTP/SCP
```

**Method B: Using SFTP/SCP**
- Upload all project files to `/home/username/public_html/rfp-evaluator` (or your preferred directory)
- Ensure `.env.local` is uploaded (see Step 3)

#### Step 3: Configure Environment Variables

Create `.env.local` file in the project root:

```bash
nano .env.local
```

Add your environment variables:
```env
# Required: OpenAI API Key
OPENAI_API_KEY=your_openai_api_key_here

# Optional: Model selection
OPENAI_MODEL=gpt-4-turbo-preview

# Optional: Maximum file size in MB
MAX_FILE_SIZE_MB=20

# Production port (default: 3000)
PORT=3000

# Node environment
NODE_ENV=production
```

**Important:** Never commit `.env.local` to version control.

#### Step 4: Install Dependencies and Build

```bash
# Install production dependencies
npm ci --production=false

# Build the application
npm run build
```

#### Step 5: Configure PM2

The `ecosystem.config.js` file is included in this project. Start the application with PM2:

```bash
# Start application with PM2
pm2 start ecosystem.config.js

# Save PM2 configuration
pm2 save

# Configure PM2 to start on server reboot
pm2 startup
# Follow the instructions provided by the command
```

#### Step 6: Configure Nginx/Apache (Reverse Proxy)

Since Next.js runs on port 3000, you'll need to set up a reverse proxy.

**For Nginx:**
Create/edit `/etc/nginx/sites-available/your-domain`:

```nginx
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        
        # Increase timeout for file uploads
        client_max_body_size 50M;
        proxy_read_timeout 300s;
        proxy_connect_timeout 300s;
        proxy_send_timeout 300s;
    }
}
```

Enable the site:
```bash
sudo ln -s /etc/nginx/sites-available/your-domain /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

**For Apache:**
Enable required modules:
```bash
sudo a2enmod proxy
sudo a2enmod proxy_http
sudo a2enmod headers
sudo a2enmod rewrite
```

Create/edit `/etc/apache2/sites-available/your-domain.conf`:

```apache
<VirtualHost *:80>
    ServerName yourdomain.com
    ServerAlias www.yourdomain.com
    
    ProxyPreserveHost On
    ProxyPass / http://localhost:3000/
    ProxyPassReverse / http://localhost:3000/
    
    # Increase timeout for file uploads
    Timeout 300
    ProxyTimeout 300
    
    # Increase body size for file uploads
    LimitRequestBody 52428800
    
    # Headers
    RequestHeader set X-Forwarded-Proto "http"
    RequestHeader set X-Real-IP %{REMOTE_ADDR}s
</VirtualHost>
```

Enable the site:
```bash
sudo a2ensite your-domain.conf
sudo systemctl restart apache2
```

#### Step 7: SSL Certificate (HTTPS)

**Using Let's Encrypt (Free):**

```bash
# Install Certbot
sudo apt-get update
sudo apt-get install certbot python3-certbot-nginx
# OR for Apache:
sudo apt-get install certbot python3-certbot-apache

# Obtain certificate
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com
# OR for Apache:
sudo certbot --apache -d yourdomain.com -d www.yourdomain.com

# Auto-renewal is set up automatically
```

#### Step 8: Firewall Configuration

Ensure port 3000 is accessible locally and ports 80/443 are open:

```bash
# If using UFW
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw status
```

## Monitoring and Maintenance

### Check Application Status

```bash
# PM2 status
pm2 status

# View logs
pm2 logs rfp-evaluator-ksa

# Restart application
pm2 restart rfp-evaluator-ksa

# Stop application
pm2 stop rfp-evaluator-ksa
```

### Update Application

```bash
cd /path/to/rfp-evaluator-ksa

# Pull latest changes (if using Git)
git pull

# Install new dependencies
npm ci --production=false

# Rebuild
npm run build

# Restart with PM2
pm2 restart rfp-evaluator-ksa
```

### Health Check

Your application includes a health check endpoint:
```bash
curl http://localhost:3000/api/health
```

## Troubleshooting

### Application Won't Start

1. Check PM2 logs: `pm2 logs rfp-evaluator-ksa`
2. Verify environment variables: `cat .env.local`
3. Check port availability: `netstat -tlnp | grep 3000`
4. Verify Node.js version: `node --version` (should be 18+)

### Reverse Proxy Issues

1. Test Next.js directly: `curl http://localhost:3000`
2. Check Nginx/Apache logs
3. Verify proxy configuration syntax
4. Restart web server: `sudo systemctl restart nginx` or `sudo systemctl restart apache2`

### File Upload Issues

1. Check `MAX_FILE_SIZE_MB` in `.env.local`
2. Verify Nginx `client_max_body_size` or Apache `LimitRequestBody`
3. Check disk space: `df -h`

### OpenAI API Issues

1. Verify `OPENAI_API_KEY` is set correctly
2. Test API key: Check OpenAI dashboard for usage/quota
3. Check application logs for API errors

## Security Considerations

1. **Environment Variables:** Never expose `.env.local` publicly
2. **Firewall:** Only expose necessary ports (80, 443)
3. **Updates:** Keep Node.js, PM2, and dependencies updated
4. **Backups:** Regularly backup your application and database
5. **SSL:** Always use HTTPS in production

## Performance Optimization

1. **PM2 Clustering:** Edit `ecosystem.config.js` to use multiple instances
2. **Caching:** Next.js handles static asset caching automatically
3. **CDN:** Consider using a CDN for static assets
4. **Monitoring:** Set up PM2 monitoring: `pm2 plus` (optional)

## Support

For HostGator-specific issues:
- Contact HostGator support
- Check HostGator documentation
- HostGator VPS documentation: https://www.hostgator.com/help/article/vps-hosting-guide

For application-specific issues:
- Check application logs: `pm2 logs`
- Review this deployment guide
- Check Next.js documentation: https://nextjs.org/docs/deployment

---

**Note:** HostGator shared hosting does not support Node.js applications. You must use VPS, dedicated, or cloud hosting for this Next.js application.
