# base stage for production
FROM node:26-alpine as base

WORKDIR /workspace/backend

COPY package*.json ./
RUN npm install

COPY . .

EXPOSE 3001

CMD ["npm", "run", "dev"]

# development stage for devcontainers to have git, openssh and bash available
FROM base AS development

RUN apk add --no-cache git openssh bash
