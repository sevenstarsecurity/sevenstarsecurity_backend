# Production Deployment Checklist

## Pre-Deployment

### Environment
- [ ] All secrets use 32+ character random strings
- [ ] `JWT_SECRET`, `JWT_REFRESH_SECRET`, `COOKIE_SECRET` are unique per environment
- [ ] `DATABASE_URL` uses SSL mode (`?sslmode=require`)
- [ ] `NODE_ENV=production`
- [ ] `REDIS_URL` is configured (or memory fallback is acceptable)
- [ ] `APP_URL` points to production domain with HTTPS

### Security
- [ ] `.env` file is NOT committed to repository
- [ ] All secrets are stored in GitHub secrets (not in code)
- [ ] CSP headers are correctly configured
- [ ] Rate limiting configured per endpoint
- [ ] JWT access token expiry ≤ 15 minutes
- [ ] JWT refresh token expiry ≤ 7 days
- [ ] Password policy enforced (min 12 chars, mixed case, numbers, special)
- [ ] CORS origin restricted to known domains
- [ ] Helmet security headers enabled
- [ ] Request size limits configured (nginx: 20MB)

### Database
- [ ] Migrations applied (`npx prisma migrate deploy`)
- [ ] Database indexes reviewed (all `@@index` in schema are applied)
- [ ] Connection pool configured (Prisma default: 10 connections)
- [ ] Backup strategy configured
- [ ] Read replica considered for high-traffic scenarios

### Application
- [ ] Build succeeds (`npm run build`)
- [ ] TypeScript check passes (`npx tsc --noEmit`)
- [ ] Lint passes (`npm run lint`)
- [ ] Tests pass (`npm test`)
- [ ] Prisma client generated (`npx prisma generate`)
- [ ] Application starts without errors
- [ ] Health endpoint returns 200

### Infrastructure
- [ ] Docker images built and pushed to registry
- [ ] Nginx configuration tested (`sudo nginx -t`)
- [ ] SSL certificates valid and auto-renewal configured
- [ ] PM2 configured for cluster mode
- [ ] Log rotation configured (daily)
- [ ] Monitoring alerts configured
- [ ] Backup cron jobs configured

## Post-Deployment

### Verification
- [ ] Health endpoint: `GET /api/health` returns 200
- [ ] API docs: `GET /api/docs/ui` loads Swagger UI
- [ ] Prometheus metrics: `GET /api/metrics` returns text
- [ ] Authentication: Login/logout flow works
- [ ] Public APIs: All public endpoints return data
- [ ] Admin APIs: All admin endpoints return data with valid JWT
- [ ] Rate limiting: Excessive requests return 429
- [ ] Maintenance mode: Public APIs return 503, admin bypasses
- [ ] Compression: Response has `Content-Encoding: gzip`

### Monitoring
- [ ] PM2 processes are running (`pm2 status`)
- [ ] Application logs are being written
- [ ] Database connections are within limits
- [ ] Memory usage is stable
- [ ] CPU usage is within expected range
- [ ] Uptime Robot (or equivalent) health check is green

### Security
- [ ] SSL certificate is valid (check expiry)
- [ ] Security headers are present (use securityheaders.com)
- [ ] No sensitive data in API responses
- [ ] Rate limiting is effective
- [ ] CSP is not blocking legitimate resources
- [ ] CORS header reflects web app origin

## Rollback Plan

### Immediate Rollback
```bash
pm2 stop sevenstar-backend
cp -r /opt/sevenstar-backend/previous /opt/sevenstar-backend/current
pm2 start sevenstar-backend
```

### Database Rollback
```bash
gunzip -c /opt/backups/postgres/sevenstar_$(date +\%Y\%m\%d).sql.gz | psql -U sevenstar -h localhost sevenstar
```

## Environment-Specific Configurations

| Setting | Development | Staging | Production |
|---------|------------|---------|------------|
| `NODE_ENV` | development | production | production |
| `LOG_LEVEL` | debug | info | info |
| `CORS_ORIGIN` | * | staging.example.com | sevenstar-backend.com |
| `REDIS_URL` | (optional) | required | required |
| `PORT` | 3000 | 3000 | 3000 |
| DB connection | Local/Dev | Staging | Production |
| Backup frequency | None | Daily | Daily |
