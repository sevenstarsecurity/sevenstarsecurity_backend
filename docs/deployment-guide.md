# Deployment Guide — Seven Star Security Backend

## Prerequisites

- **Server**: Contabo VPS (or any Ubuntu 24.04 server)
- **Domains**: `sevenstar-backend.com` (pointed to server IP via Cloudflare)
- **Services**: Node.js 22 LTS, PostgreSQL 16, Redis 7, Nginx, PM2

---

## 1. Server Initial Setup

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js 22 LTS
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs git

# Install build tools
sudo apt install -y build-essential python3

# Install PM2 globally
npm install -g pm2

# Verify installations
node --version   # v22.x
npm --version    # 10.x
pm2 --version    # 5.x
```

---

## 2. Database Setup (PostgreSQL)

```bash
# Install PostgreSQL
sudo apt install -y postgresql postgresql-contrib

# Start and enable
sudo systemctl start postgresql
sudo systemctl enable postgresql

# Create database
sudo -u postgres psql -c "CREATE USER sevenstar WITH PASSWORD 'your_strong_password';"
sudo -u postgres psql -c "CREATE DATABASE sevenstar OWNER sevenstar;"
sudo -u postgres psql -c "GRANT ALL PRIVILEGES ON DATABASE sevenstar TO sevenstar;"

# Configure for remote access (if needed)
sudo nano /etc/postgresql/16/main/pg_hba.conf
# Add: host    sevenstar    sevenstar    127.0.0.1/32    md5
```

---

## 3. Redis Setup

```bash
# Install Redis
sudo apt install -y redis-server

# Configure
sudo nano /etc/redis/redis.conf
# Set: requirepass your_strong_redis_password
# Set: bind 127.0.0.1

# Start and enable
sudo systemctl start redis-server
sudo systemctl enable redis-server
```

---

## 4. Application Deployment

```bash
# Create application directory
sudo mkdir -p /opt/sevenstar-backend
sudo chown $USER:$USER /opt/sevenstar-backend
cd /opt/sevenstar-backend

# Clone repository
git clone https://github.com/your-org/sevenstar-backend.git .
# OR copy from CI artifact

# Create environment file
cp .env.example .env
nano .env
# Fill in all production values

# Install dependencies
npm ci --only=production

# Generate Prisma client
npx prisma generate

# Run database migrations
npx prisma migrate deploy

# Seed initial data (first time only)
npm run seed

# Build application
npm run build
```

---

## 5. PM2 Process Manager

```bash
# Copy ecosystem.config.js to server
# Start with PM2
pm2 start ecosystem.config.js

# Save PM2 process list
pm2 save

# Setup PM2 to start on boot
pm2 startup systemd
sudo env PATH=$PATH:/usr/bin pm2 startup systemd -u $USER --hp /home/$USER
```

---

## 6. Nginx Reverse Proxy

```bash
# Install Nginx
sudo apt install -y nginx

# Copy configuration
sudo cp nginx.conf /etc/nginx/nginx.conf

# Create SSL directory
sudo mkdir -p /etc/nginx/ssl

# Test configuration
sudo nginx -t

# Restart Nginx
sudo systemctl restart nginx
sudo systemctl enable nginx
```

---

## 7. SSL Certificate (Let's Encrypt)

```bash
# Install Certbot
sudo apt install -y certbot python3-certbot-nginx

# Obtain certificate
sudo certbot --nginx -d sevenstar-backend.com -d www.sevenstar-backend.com

# Auto-renewal (already configured via systemd timer)
sudo systemctl status certbot.timer

# Test renewal
sudo certbot renew --dry-run
```

---

## 8. Cloudflare DNS

1. Add A record: `sevenstar-backend.com` → your server IP
2. Add CNAME record: `www` → `sevenstar-backend.com`
3. Set proxy status to **Proxied** (orange cloud) for DDoS protection
4. Configure SSL/TLS: **Full (strict)**

---

## 9. Environment Variables Checklist

| Variable | Source | Required |
|----------|--------|----------|
| `DATABASE_URL` | PostgreSQL connection string | ✅ |
| `JWT_SECRET` | 32+ char random string | ✅ |
| `JWT_REFRESH_SECRET` | 32+ char random string | ✅ |
| `COOKIE_SECRET` | 32+ char random string | ✅ |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary dashboard | ✅ |
| `CLOUDINARY_API_KEY` | Cloudinary dashboard | ✅ |
| `CLOUDINARY_API_SECRET` | Cloudinary dashboard | ✅ |
| `REDIS_URL` | `redis://:password@localhost:6379` | Optional |
| `SENTRY_DSN` | Sentry project settings | Optional |
| `APP_URL` | `https://sevenstar-backend.com` | ✅ |

---

## 10. Verification

```bash
# Check PM2 status
pm2 status

# Check application health
curl https://sevenstar-backend.com/api/health

# Check Nginx
sudo nginx -t

# Check logs
pm2 logs sevenstar-backend
tail -f /var/log/nginx/access.log
```

---

## 11. Rollback Procedure

```bash
# Stop current version
pm2 stop sevenstar-backend

# Restore previous version
cd /opt/sevenstar-backend
cp -r previous current

# Restart
pm2 start sevenstar-backend

# Verify health
curl https://sevenstar-backend.com/api/health
```

---

## 12. Monitoring

- **PM2**: `pm2 monit`
- **Nginx**: `sudo tail -f /var/log/nginx/access.log`
- **Application**: `pm2 logs sevenstar-backend`
- **System**: `htop`, `df -h`, `free -m`
- **Prometheus metrics**: `curl https://sevenstar-backend.com/api/metrics`
- **Uptime Robot**: Configure HTTP monitor to `https://sevenstar-backend.com/api/health`
- **Sentry**: Application errors forwarded automatically (if configured)
