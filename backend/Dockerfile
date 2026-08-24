# Base stage
#===============================================================================
FROM node:26-alpine AS base
WORKDIR /workspace/backend
EXPOSE 3001

# Install dependencies stage
#===============================================================================
FROM base AS deps
COPY package*.json ./
RUN npm ci

# Development Target
#===============================================================================
FROM deps AS development
ENV NODE_ENV=development

COPY --link . .


CMD ["npm", "run", "dev"]

# Builder stage
# Compiles Typescript, bundles React, etc
# Strips away the devDependencies
#===============================================================================
FROM deps AS builder
COPY . .
RUN npm run build && npm prune --omit=dev

# Production Target
#===============================================================================
FROM base AS prod
ENV NODE_ENV=production
USER node

COPY --chown=node:node --from=builder /workspace/backend/node_modules ./node_modules
COPY --chown=node:node --from=builder /workspace/backend/dist ./dist
COPY --chown=node:node --from=builder /workspace/backend/package*.json ./

EXPOSE 3001
CMD ["node", "dist/index.js"]