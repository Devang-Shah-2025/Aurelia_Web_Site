# ============================================
# AURELIA JEWELS - Multi-stage Dockerfile
# ============================================

# Base image with all dependencies
FROM node:20-alpine AS base

# Install system dependencies
RUN apk add --no-cache \
    libc6-compat \
    openssl \
    python3 \
    make \
    g++ \
    vips-dev \
    git \
    curl

# Enable corepack for pnpm/yarn
RUN corepack enable

WORKDIR /app

# ============================================
# DEPENDENCIES STAGE
# ============================================
FROM base AS deps

# Copy package files
COPY package.json package-lock.json* ./
COPY prisma ./prisma/

# Install dependencies
RUN npm ci --prefer-offline --no-audit --no-fund

# Generate Prisma Client
RUN npx prisma generate

# ============================================
# BUILD STAGE
# ============================================
FROM base AS builder

COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Build-time environment variables
ARG NEXT_PUBLIC_APP_URL
ARG NEXT_PUBLIC_CDN_URL
ARG NEXT_PUBLIC_MODELS_URL
ARG NEXT_PUBLIC_TEXTURES_URL
ARG NEXT_PUBLIC_HDRIS_URL

ENV NEXT_PUBLIC_APP_URL=${NEXT_PUBLIC_APP_URL}
ENV NEXT_PUBLIC_CDN_URL=${NEXT_PUBLIC_CDN_URL}
ENV NEXT_PUBLIC_MODELS_URL=${NEXT_PUBLIC_MODELS_URL}
ENV NEXT_PUBLIC_TEXTURES_URL=${NEXT_PUBLIC_TEXTURES_URL}
ENV NEXT_PUBLIC_HDRIS_URL=${NEXT_PUBLIC_HDRIS_URL}

# Generate Prisma Client (again for build)
RUN npx prisma generate

# Build the application
RUN npm run build

# ============================================
# DEVELOPMENT STAGE
# ============================================
FROM base AS development

ENV NODE_ENV=development

COPY --from=deps /app/node_modules ./node_modules
COPY . .

EXPOSE 3000

CMD ["npm", "run", "dev"]

# ============================================
# PRODUCTION STAGE
# ============================================
FROM base AS production

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

# Create non-root user
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

# Copy built application
COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

# Copy prisma files for migrations
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma

USER nextjs

EXPOSE 3000

ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

CMD ["node", "server.js"]