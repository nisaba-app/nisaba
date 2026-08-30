# Base stage
#===============================================================================
FROM node:26-alpine AS base
RUN apk add --no-cache libc6-compat
WORKDIR /workspace/frontend
EXPOSE 3000

# Install dependencies stage
#===============================================================================
FROM base AS deps
COPY frontend/package*.json ./
RUN npm ci

# Development Target
#===============================================================================
FROM deps AS development
ENV NODE_ENV=development

COPY --link frontend .

CMD ["npx", "next", "dev", "-H", "0.0.0.0"]

# Builder stage
#===============================================================================
FROM deps AS builder
ENV NODE_ENV=production

COPY --link frontend .
COPY --link backend/src/config ./shared/config
COPY --link backend/src/lib ./shared/lib

RUN npm run build

# Production Target (Next.js Standalone)
#===============================================================================
FROM base AS prod
# ENV vars that will be used by server.js produced by Next.js standalone option
ENV NODE_ENV=production
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

USER node

COPY --chown=node:node --from=builder /workspace/frontend/public ./public
COPY --chown=node:node --from=builder /workspace/frontend/.next/standalone ./
COPY --chown=node:node --from=builder /workspace/frontend/.next/static ./.next/static

CMD ["node", "server.js"]
