# Base stage
#===============================================================================
FROM node:26-alpine AS base
WORKDIR /workspace
# TODO: check if expose is needed, or only informational?
EXPOSE 3001

# Install dependencies stage
#===============================================================================
FROM base AS deps
# .npmrc must come along: it pins peer-dependency resolution (see the file for
# why) and without it npm resolves peers differently from the lockfile.
COPY .npmrc package.json package-lock.json ./
COPY packages/shared/package.json ./packages/shared/
COPY backend/package.json ./backend/
RUN npm ci --workspace @ft/backend

# Development Target
#===============================================================================
FROM deps AS development
ENV NODE_ENV=development

COPY --link . /workspace/
RUN chmod +x /workspace/backend/entrypoint.sh /workspace/backend/scripts/build-migrations.sh

WORKDIR /workspace/backend
ENTRYPOINT ["./entrypoint.sh"]
CMD ["npx", "tsx", "watch", "./src/modules/main.ts"]

# Builder stage
#===============================================================================
FROM deps AS builder
ENV NODE_ENV=production
ENV DB_DRIVER=pglite

COPY --link . /workspace/
RUN chmod +x /workspace/backend/scripts/build-migrations.sh

WORKDIR /workspace/backend
RUN npm run build:migrations --workspace @ft/backend
RUN npm run build --workspace @ft/backend

# Production dependencies stage
#===============================================================================
FROM base AS prod-deps
COPY .npmrc package.json package-lock.json ./
COPY packages/shared/package.json ./packages/shared/
COPY backend/package.json ./backend/
RUN npm ci --omit=dev --workspace @ft/backend

# Production Target
#===============================================================================
FROM base AS prod
ENV NODE_ENV=production

RUN mkdir -p /srv/public && chown node:node /srv/public

WORKDIR /workspace/backend

COPY --chown=node:node --from=prod-deps /workspace/node_modules /workspace/node_modules
COPY --chown=node:node --from=prod-deps /workspace/package.json /workspace/package.json
COPY --chown=node:node --from=prod-deps /workspace/.npmrc /workspace/.npmrc
COPY --chown=node:node --from=builder /workspace/packages /workspace/packages
COPY --chown=node:node --from=builder /workspace/backend ./

RUN chmod +x entrypoint.sh

USER node

ENTRYPOINT ["./entrypoint.sh"]
CMD ["npx", "tsx", "./src/modules/main.ts"]