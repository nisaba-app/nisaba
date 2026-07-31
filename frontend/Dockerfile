# base stage for production
FROM node:26-alpine AS base

WORKDIR /workspace/frontend

COPY package*.json ./
RUN npm install

COPY . .

EXPOSE 3000

CMD ["npm", "run", "dev"]

# development stage for devcontainers to have git, openssh and bash available
FROM base AS development

RUN apk add --no-cache git openssh bash