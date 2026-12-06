# AURELIA JEWELS - Deployment Guide

Complete guide for deploying AURELIA JEWELS to production.

## 🏗️ Architecture Overview

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│   Vercel/Next.js │────▶│   PostgreSQL    │     │     Redis       │
│   (Frontend/API)  │     │   (Neon/Supabase)│    │   (Upstash)     │
└─────────────────┘     └─────────────────┘     └─────────────────┘
         │                       │                       │
         ▼                       ▼                       ▼
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│   Cloudinary    │     │   MeiliSearch   │     │   Stripe/       │
│   (Media CDN)   │     │   (Search)      │     │   Razorpay      │
└─────────────────┘     └─────────────────┘     └─────────────────┘
```

## 📋 Pre-Deployment Checklist

### Infrastructure
- [ ] PostgreSQL database (Neon, Supabase, or self-hosted)
- [ ] Redis instance (Upstash recommended)
- [ ] MeiliSearch instance (or use Postgres full-text search)
- [ ] Cloudinary account (or AWS S3 + CloudFront)
- [ ] Stripe account (international payments)
- [ ] Razorpay account (India payments)
- [ ] Resend/SendGrid account (emails)
- [ ] Google Cloud project (OAuth)
- [ ] Sentry project (error tracking)
- [ ] PostHog project (analytics)

### Environment Variables
Ensure all required variables are set in Vercel dashboard:

```env
# Application
NEXT_PUBLIC_APP_URL=https://your-domain.com
NEXTAUTH_URL=https://your-domain.com
NEXTAUTH_SECRET=generate-with-openssl-rand-base64-32

# Database
DATABASE_URL=postgresql://user:pass@host:5432/db?sslmode=require

# Redis
REDIS_URL=rediss://default:pass@host.upstash.io:6379

# Auth
NEXTAUTH_SECRET=generate-with-openssl-rand-base64-32
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=

# Payments
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
RAZORPAY_WEBHOOK_SECRET=
STRIPE_SECRET_KEY=
STRIPE_PUBLISHABLE_KEY=
STRIPE_WEBHOOK_SECRET=

# Storage
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

# Search
MEILISEARCH_HOST=https://your-meilisearch.cloud
MEILISEARCH_API_KEY=

# Email
RESEND_API_KEY=
EMAIL_FROM="AURELIA JEWELS <noreply@your-domain.com>"

# Analytics
NEXT_PUBLIC_POSTHOG_KEY=
SENTRY_DSN=
```

---

## 🚀 Deployment Options

### Option 1: Vercel (Recommended)

#### 1. Connect Repository
1. Go to [Vercel Dashboard](https://vercel.com/dashboard)
2. Click "Add New..." → "Project"
3. Import your GitHub/GitLab/Bitbucket repository

#### 2. Configure Environment Variables
In Vercel dashboard → Settings → Environment Variables, add all variables from the checklist above.

#### 3. Configure Build Settings
```
Build Command: pnpm run build
Output Directory: .next
Install Command: pnpm install
Development Command: pnpm run dev
```

#### 4. Configure Domains
- Add custom domain in Vercel → Settings → Domains
- Configure DNS records:
  - A record: `@` → `76.76.21.21` (Vercel IP)
  - CNAME: `www` → `cname.vercel-dns.com`

#### 5. Deploy
- Push to `main` branch → automatic deployment
- Preview deployments for PRs
- Production deployment on merge to `main`

### Option 2: Docker + Self-Hosted

#### 1. Build Image
```bash
docker build -t aurelia-jewels .
```

#### 2. Run with Docker Compose
```bash
# Production
docker-compose -f docker-compose.yml -f docker-compose.prod.yml up -d

# With custom env file
docker-compose --env-file .env.prod up -d
```

#### 3. Production Docker Compose Override
Create `docker-compose.prod.yml`:
```yaml
version: '3.8'

services:
  app:
    image: aurelia-jewels:latest
    restart: unless-stopped
    environment:
      - NODE_ENV=production
    deploy:
      resources:
        limits:
          memory: 2G
          cpus: '2'
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:3000/api/health"]
      interval: 30s
      timeout: 10s
      retries: 3
      start_period: 40s

  postgres:
    image: postgres:16
    restart: unless-stopped
    environment:
      - POSTGRES_USER=aurelia
      - POSTGRES_PASSWORD=${POSTGRES_PASSWORD}
      - POSTGRES_DB=aurelia_jewels
    volumes:
      - postgres-prod:/var/lib/postgresql/data
    deploy:
      resources:
        limits:
          memory: 1G

  redis:
    image: redis:7-alpine
    restart: unless-stopped
    command: redis-server --appendonly yes --maxmemory 512mb --maxmemory-policy allkeys-lru
    volumes:
      - redis-prod:/data

volumes:
  postgres-prod:
  redis-prod:
```

#### 4. Run Migrations
```bash
docker-compose exec app pnpm run db:migrate deploy
```

#### 5. Setup Reverse Proxy (Nginx)
```nginx
server {
    listen 80;
    server_name your-domain.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name your-domain.com;

    ssl_certificate /etc/letsencrypt/live/your-domain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/your-domain.com/privkey.pem;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

### Option 3: Kubernetes (Advanced)

```yaml
# k8s/deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: aurelia-jewels
spec:
  replicas: 3
  selector:
    matchLabels:
      app: aurelia-jewels
  template:
    metadata:
      labels:
        app: aurelia-jewels
    spec:
      containers:
      - name: app
        image: aurelia-jewels:latest
        ports:
        - containerPort: 3000
        envFrom:
        - secretRef:
            name: aurelia-secrets
        resources:
          requests:
            memory: "512Mi"
            cpu: "250m"
          limits:
            memory: "1Gi"
            cpu: "500m"
        livenessProbe:
          httpGet:
            path: /api/health
            port: 3000
          initialDelaySeconds: 30
          periodSeconds: 10
        readinessProbe:
          httpGet:
            path: /api/health
            port: 3000
          initialDelaySeconds: 5
          periodSeconds: 5
---
apiVersion: v1
kind: Service
metadata:
  name: aurelia-jewels
spec:
  selector:
    app: aurelia-jewels
  ports:
  - port: 80
    targetPort: 3000
  type: ClusterIP
---
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: aurelia-jewels
  annotations:
    cert-manager.io/cluster-issuer: letsencrypt-prod
    nginx.ingress.kubernetes.io/ssl-redirect: "true"
spec:
  tls:
  - hosts:
    - your-domain.com
    secretName: aurelia-tls
  rules:
  - host: your-domain.com
    http:
      paths:
      - path: /
        pathType: Prefix
        backend:
          service:
            name: aurelia-jewels
            port:
              number: 80
```

---

## 🔧 Post-Deployment Setup

### 1. Database Migration
```bash
# Vercel: Automatic on deploy
# Docker: Run once after deploy
pnpm run db:migrate deploy

# Verify
pnpm run db:studio
```

### 2. Seed Database (Optional)
```bash
# Only for fresh installs
pnpm run db:seed
```

### 3. Search Index Setup
```bash
# Index products
curl -X POST https://your-meilisearch.cloud/indexes/products/documents \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d @products.json

# Configure settings
curl -X PATCH https://your-meilisearch.cloud/indexes/products/settings \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "searchableAttributes": ["name", "description", "category", "tags"],
    "filterableAttributes": ["category", "metal", "purity", "price", "inStock"],
    "sortableAttributes": ["price", "createdAt", "popularity"],
    "rankingRules": ["words", "typo", "proximity", "attribute", "sort", "exactness"]
  }'
```

### 4. Media Storage (Cloudinary)
```bash
# Upload folders structure
# aurelia-jewels/
#   ├── products/
  #   ├── collections/
  #   ├── banners/
  #   ├── models/
  #   └── textures/

# Configure upload presets
# aurelia_products (auto: format, quality: 85, fetch_format: auto)
# aurelia_models (raw)
# aurelia_textures (auto: format, quality: 90)
```

### 5. Payment Webhooks
Configure in provider dashboards:

**Razorpay**
- URL: `https://your-domain.com/api/payments/razorpay/webhook`
- Events: `payment.captured`, `payment.failed`, `refund.created`, `order.paid`

**Stripe**
- URL: `https://your-domain.com/api/payments/stripe/webhook`
- Events: `payment_intent.succeeded`, `payment_intent.payment_failed`, `charge.refunded`, `payment_intent.canceled`

### 6. Email Service (Resend)
```bash
# Verify domain
# Add DNS records from Resend dashboard

# Test
curl -X POST https://api.resend.com/emails \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"from": "AURELIA JEWELS <noreply@your-domain.com>", "to": "test@example.com", "subject": "Test", "html": "<h1>Test</h1>"}'
```

### 7. Search Index (MeiliSearch)
```bash
# Create indexes
curl -X POST https://your-meilisearch.cloud/indexes \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"uid": "products", "primaryKey": "id"}'

curl -X POST https://your-meilisearch.cloud/indexes \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"uid": "categories", "primaryKey": "id"}'
```

### 7. Monitoring & Alerts

#### Sentry
```bash
# Add to vercel.json or environment
SENTRY_DSN=https://xxx@sentry.io/xxx
SENTRY_ORG=your-org
SENTRY_PROJECT=aurelia-jewels
```

#### Vercel Analytics
- Enable in Vercel dashboard → Analytics

#### PostHog
```bash
NEXT_PUBLIC_POSTHOG_KEY=phc_xxx
NEXT_PUBLIC_POSTHOG_HOST=https://app.posthog.com
```

#### Sentry
```bash
SENTRY_DSN=https://xxx@sentry.io/xxx
SENTRY_ORG=your-org
SENTRY_PROJECT=aurelia-jewels
```

### 8. Health Checks

```bash
# API health
curl https://your-domain.com/api/health

# Database
curl https://your-domain.com/api/health/db

# Redis
curl https://your-domain.com/api/health/redis

# MeiliSearch
curl https://your-domain.com/api/health/meilisearch
```

Expected response:
```json
{
  "status": "healthy",
  "timestamp": "2024-01-15T10:30:00Z",
  "services": {
    "database": "connected",
    "redis": "connected",
    "meilisearch": "connected",
    "payments": "operational"
  }
}
```

---

## 🔄 Rollback Procedure

### Vercel
1. Go to Vercel Dashboard → Deployments
2. Click "..." on previous deployment → "Promote to Production"
3. Or: `vercel rollback <deployment-url>`

### Docker
```bash
# Rollback to previous image
docker tag aurelia-jewels:previous aurelia-jewels:latest
docker-compose up -d
```

### Database Rollback
```bash
# If migration caused issues
pnpm run db:migrate resolve --rolled-back <migration-name>

# Or restore from backup
# Use provider's point-in-time recovery (Neon, Supabase, etc.)
```

---

## 📊 Post-Deployment Verification

### Smoke Tests
```bash
# Health checks
curl -f https://your-domain.com/api/health
curl -f https://your-domain.com/api/health/db
curl -f https://your-domain.com/api/health/redis

# Critical paths
curl -f https://your-domain.com/
curl -f https://your-domain.com/shop
curl -f https://your-domain.com/product/celestial-solitaire-ring
curl -f https://your-domain.com/account
curl -f https://your-domain.com/cart
curl -f https://your-domain.com/checkout
curl -f https://your-domain.com/admin
```

### Critical User Flows
- [ ] User registration → email verification → login
- [ ] Browse products → add to cart → checkout → payment (test mode)
- [ ] Guest checkout
- [ ] Order confirmation email
- [ ] Order tracking
- [ ] Return/exchange flow
- [ ] Admin login → dashboard → manage orders
- [ ] Admin → create product → publish
- [ ] Admin → order management → status update
- [ ] 3D showroom loads
- ✅ Floor plan editor loads
- ✅ 3D product viewer works
- ✅ AR try-on initiates

---

## 🚨 Incident Response

### Common Issues

| Issue | Diagnosis | Resolution |
|-------|-----------|------------|
| 500 errors | Check Vercel logs / Docker logs | Check Prisma connection, env vars |
| Slow queries | Check Prisma logs, add indexes | `EXPLAIN ANALYZE` |
| Payment failures | Check webhook logs, provider dashboard | Verify signatures, idempotency keys |
| Email not sending | Check Resend dashboard, domain verification | Check SPF/DKIM/DMARC |
| 3D not loading | Check model format, CDN headers | Verify .glb/.gltf, CORS headers |

### Emergency Contacts
- **Vercel Support**: support@vercel.com (4h SLA)
- **Neon/Supabase**: support@ (4h SLA)
- **Upstash Redis**: support@upstash.com (4h SLA)
- **Stripe**: support@stripe.com (4h SLA)
- **Razorpay**: support@razorpay.com (4h SLA)
- **MeiliSearch**: support@meilisearch.com (8h SLA)

---

## 📞 Support Contacts

| Service | Contact | SLA |
|---------|---------|-----|
| Vercel | support@vercel.com | 4h |
| Neon | support@neon.tech | 4h |
| Upstash | support@upstash.com | 4h |
| Cloudinary | support@cloudinary.com | 8h |
| Stripe | support@stripe.com | 4h |
| Razorpay | support@razorpay.com | 4h |
| MeiliSearch | support@meilisearch.com | 8h |

---

## 📚 Additional Resources

- [Next.js Deployment Docs](https://nextjs.org/docs/deployment)
- [Vercel Platform Docs](https://vercel.com/docs)
- [Prisma Deployment](https://www.prisma.io/docs/guides/deployment)
- [NextAuth.js Deployment](https://next-auth.js.org/deployment)
- [PWA Checklist](https://web.dev/pwa-checklist/)

---

**Last Updated**: 2024-01-15  
**Version**: 1.0.0  
**Maintained by**: AURELIA JEWELS Engineering Team