# Disaster Recovery Plan — Seven Star Security Backend

## Recovery Objectives

- **RPO** (Recovery Point Objective): Maximum 24 hours of data loss
- **RTO** (Recovery Time Objective): Maximum 4 hours to restore service

---

## 1. Daily Database Backup

### Automated (via cron + pg_dump)

```bash
# Create backup directory
sudo mkdir -p /opt/backups/postgres
sudo chown postgres:postgres /opt/backups/postgres

# Add cron job (runs daily at 2 AM)
sudo crontab -e
# Add:
0 2 * * * pg_dump -U sevenstar -h localhost sevenstar | gzip > /opt/backups/postgres/sevenstar_$(date +\%Y\%m\%d_\%H\%M\%S).sql.gz
```

### Backup Retention

```bash
# Keep last 30 days of backups, remove older ones
find /opt/backups/postgres -name "*.sql.gz" -mtime +30 -delete
```

### Off-site Backup (to Cloudinary or S3)

```bash
# Upload to S3 (future)
# aws s3 sync /opt/backups s3://sevenstar-backups/

# Or use rsync to another server
# rsync -avz /opt/backups user@backup-server:/backups/
```

---

## 2. Environment Backup

```bash
# Backup environment configuration
cp /opt/sevenstar-backend/.env /opt/backups/env/$(date +\%Y\%m\%d).env

# Backup Nginx configuration
sudo cp -r /etc/nginx /opt/backups/nginx/$(date +\%Y\%m\%d)

# Backup PM2 configuration
pm2 dump
cp ~/.pm2/dump.pm2 /opt/backups/pm2/$(date +\%Y\%m\%d).pm2
```

---

## 3. Application Backup

```bash
# Backup current build
cd /opt/sevenstar-backend
tar -czf /opt/backups/app/sevenstar-$(date +\%Y\%m\%d).tar.gz \
  --exclude=node_modules \
  --exclude=.next \
  --exclude=logs \
  .
```

---

## 4. Restore Procedure

### Restore Database

```bash
# Find the latest backup
ls -lt /opt/backups/postgres/*.sql.gz | head -1

# Restore from backup
gunzip -c /opt/backups/postgres/sevenstar_20250101_020000.sql.gz | \
  psql -U sevenstar -h localhost sevenstar
```

### Restore Application

```bash
# Stop current version
pm2 stop sevenstar-backend

# Restore from backup
cd /opt/sevenstar-backend
tar -xzf /opt/backups/app/sevenstar-20250101.tar.gz -C /tmp/restore
cp -r /tmp/restore/* .

# Restore environment
cp /opt/backups/env/20250101.env .env

# Rebuild
npm ci --only=production
npx prisma generate
npm run build

# Restart
pm2 start sevenstar-backend
```

### Full Server Restore

```bash
# 1. Provision new server with Ubuntu 24.04
# 2. Install dependencies (Node.js, PostgreSQL, Redis, Nginx)
# 3. Restore database
# 4. Restore application files
# 5. Restore environment
# 6. Restore Nginx configuration
# 7. Obtain new SSL certificate
# 8. Start application
# 9. Verify health endpoint
```

---

## 5. Rollback Procedure

```bash
# If pm2 is running
pm2 stop sevenstar-backend

# Restore previous version
if [ -d "/opt/sevenstar-backend/previous" ]; then
  rm -rf /opt/sevenstar-backend/current
  mv /opt/sevenstar-backend/previous /opt/sevenstar-backend/current
fi

# Restart
cd /opt/sevenstar-backend/current
pm2 start ecosystem.config.js

# Verify
curl -f http://localhost:3000/api/health || {
  echo "Rollback failed, check logs"
  pm2 logs sevenstar-backend --lines 50
}
```

---

## 6. Monitoring Alert Triggers

| Alert | Threshold | Action |
|-------|-----------|--------|
| Database connection failure | 3 consecutive failures | Restart PostgreSQL, notify admin |
| Application down | Health check fails 5x | PM2 restart, notify admin |
| Disk usage > 90% | /dev/sda1 > 90% | Clean logs, expand volume |
| Memory usage > 90% | RAM > 90% | Check for memory leak, restart |
| Backup failure | No backup for 48 hours | Manual backup, investigate cron |

---

## 7. Recovery Contact

- **Primary**: devops@sevenstarsecurity.com
- **Secondary**: admin@sevenstarsecurity.com
- **Emergency**: +1-xxx-xxx-xxxx
