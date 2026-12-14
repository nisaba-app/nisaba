# Base stage
#===============================================================================
FROM node:26-alpine AS base
ARG FRONTEND_PORT=3000
RUN apk add --no-cache libc6-compat
WORKDIR /workspace
EXPOSE ${FRONTEND_PORT}

# Install dependencies stage
#
# Only @ft/frontend and @ft/shared manifests are copied.
#===============================================================================
FROM base AS deps
# .npmrc must come along: it pins peer-dependency resolution and without it 
# npm resolves peers differently from the lockfile.
COPY .npmrc package.json package-lock.json ./
COPY packages/shared/package.json ./packages/shared/
COPY frontend/package.json ./frontend/
RUN npm ci --workspace @ft/frontend

# Development Target
#===============================================================================
FROM deps AS development
ARG FRONTEND_PORT=3000
ENV NODE_ENV=development
ENV PORT=${FRONTEND_PORT}

COPY --link . /workspace/

WORKDIR /workspace/frontend
CMD ["npx", "next", "dev", "-H", "0.0.0.0"]

# Builder stage
#===============================================================================
FROM deps AS builder
ENV NODE_ENV=production

# Needed while Next.js evaluates modules at build time.
ARG APP_URL
ARG NEXT_PUBLIC_APP_URL
ARG BACKEND_CONTAINER_URL
ARG NEXT_PUBLIC_PAGE_TITLE
ARG NEXT_PUBLIC_EMAIL_ADDRESS
ENV APP_URL=${APP_URL}
ENV NEXT_PUBLIC_APP_URL=${NEXT_PUBLIC_APP_URL}
ENV BACKEND_CONTAINER_URL=${BACKEND_CONTAINER_URL}
ENV NEXT_PUBLIC_PAGE_TITLE=${NEXT_PUBLIC_PAGE_TITLE}
ENV NEXT_PUBLIC_EMAIL_ADDRESS=${NEXT_PUBLIC_EMAIL_ADDRESS}

COPY --link . /workspace/

WORKDIR /workspace/frontend
RUN npm run build --workspace @ft/frontend

# Production Target (Next.js Standalone)
#===============================================================================
FROM base AS prod
ARG FRONTEND_PORT=3000
# ENV vars consumed by the server.js produced by the standalone output
ENV NODE_ENV=production
ENV PORT=${FRONTEND_PORT}
ENV HOSTNAME="0.0.0.0"

USER node
WORKDIR /workspace

COPY --chown=node:node --from=builder /workspace/frontend/public ./frontend/public
COPY --chown=node:node --from=builder /workspace/frontend/.next/standalone ./
COPY --chown=node:node --from=builder /workspace/frontend/.next/static ./frontend/.next/static

CMD ["node", "frontend/server.js"]
