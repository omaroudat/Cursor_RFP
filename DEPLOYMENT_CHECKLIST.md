# HostGator Deployment Checklist

Use this checklist to ensure a smooth deployment.

## Pre-Deployment

- [ ] Verify you have HostGator VPS, Dedicated, or Cloud hosting (Shared hosting won't work)
- [ ] Confirm SSH access to your server
- [ ] Verify domain is pointing to HostGator nameservers
- [ ] Obtain OpenAI API key (if not already available)
- [ ] Backup existing application (if upgrading)

## Server Setup

- [ ] SSH into server: `ssh username@your-server-ip`
- [ ] Install Node.js 18+: `node --version` should show v18+
- [ ] Install PM2 globally: `npm install -g pm2`
- [ ] Verify web server (Nginx/Apache) is running

## Application Deployment

- [ ] Upload all project files to server (via Git, SFTP, or SCP)
- [ ] Navigate to application directory: `cd /path/to/rfp-evaluator-ksa`
- [ ] Create `.env.local` file with required variables:
  - [ ] `OPENAI_API_KEY` (required)
  - [ ] `OPENAI_MODEL` (optional, default: gpt-4-turbo-preview)
  - [ ] `MAX_FILE_SIZE_MB` (optional, default: 20)
  - [ ] `PORT` (optional, default: 3000)
  - [ ] `NODE_ENV=production`
- [ ] Make deploy script executable: `chmod +x deploy.sh`
- [ ] Run deployment script: `./deploy.sh`
- [ ] OR manually: `npm ci`, `npm run build`, `pm2 start ecosystem.config.js`

## Web Server Configuration

- [ ] Configure Nginx or Apache reverse proxy
- [ ] Point domain to `http://localhost:3000`
- [ ] Set `client_max_body_size` (Nginx) or `LimitRequestBody` (Apache) to 50M
- [ ] Test reverse proxy: `curl http://localhost:3000/api/health`

## SSL Certificate

- [ ] Install Certbot: `sudo apt-get install certbot python3-certbot-nginx` (or `-apache`)
- [ ] Obtain SSL certificate: `sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com`
- [ ] Verify HTTPS is working: Visit `https://yourdomain.com`

## Security

- [ ] Ensure `.env.local` is NOT in public directory
- [ ] Verify `.env.local` has correct file permissions: `chmod 600 .env.local`
- [ ] Configure firewall (UFW): `sudo ufw allow 80/tcp` and `sudo ufw allow 443/tcp`
- [ ] Ensure port 3000 is NOT publicly accessible (only via reverse proxy)

## Testing

- [ ] Test homepage: Visit `https://yourdomain.com`
- [ ] Test health endpoint: `curl https://yourdomain.com/api/health`
- [ ] Test file upload (upload a PDF and DOCX file)
- [ ] Test analysis workflow end-to-end
- [ ] Verify OpenAI API is working (check PM2 logs)

## Monitoring

- [ ] Check PM2 status: `pm2 status`
- [ ] View application logs: `pm2 logs rfp-evaluator-ksa`
- [ ] Set up PM2 auto-start on reboot: `pm2 startup` (follow instructions)
- [ ] Monitor application memory usage: `pm2 monit`

## Post-Deployment

- [ ] Document server IP and credentials securely
- [ ] Set up regular backups (application files and `.env.local`)
- [ ] Configure monitoring/alerts (optional)
- [ ] Update DNS records if needed
- [ ] Test from different devices/locations

## Troubleshooting Resources

- PM2 logs: `pm2 logs rfp-evaluator-ksa`
- Application logs: `./logs/out.log` and `./logs/err.log`
- Nginx logs: `/var/log/nginx/error.log`
- Apache logs: `/var/log/apache2/error.log`
- System resources: `htop` or `top`

## Quick Commands Reference

```bash
# Application management
pm2 status                          # Check status
pm2 logs rfp-evaluator-ksa          # View logs
pm2 restart rfp-evaluator-ksa       # Restart app
pm2 stop rfp-evaluator-ksa          # Stop app
pm2 delete rfp-evaluator-ksa        # Remove from PM2

# Updates
cd /path/to/rfp-evaluator-ksa
git pull                            # Or upload new files
npm ci                              # Install dependencies
npm run build                       # Rebuild
pm2 restart rfp-evaluator-ksa       # Restart

# Health checks
curl http://localhost:3000/api/health
curl https://yourdomain.com/api/health
```

---

**Important Notes:**

1. **Shared hosting is NOT supported** - You must have VPS, Dedicated, or Cloud hosting
2. **Environment variables are sensitive** - Never commit `.env.local` to Git
3. **SSL is recommended** - Always use HTTPS in production
4. **Regular backups** - Backup your application and `.env.local` regularly
5. **Keep dependencies updated** - Run `npm audit` and update packages regularly
