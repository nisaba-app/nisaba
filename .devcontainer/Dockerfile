# -----------------------------------------------------------------------------
# Development container
#
# One container for the whole npm workspace: backend, frontend and
# packages/shared
#
# The base image matches backend/Dockerfile and frontend/Dockerfile
# -----------------------------------------------------------------------------
FROM node:26-alpine AS dev

# Tooling expected in an interactive development environment.
RUN apk add --no-cache \
      bash \
      build-base \
      curl \
      git \
      libc6-compat \
      openssh-client \
      postgresql-client \
      python3

ENV SHELL=/bin/bash \
    NODE_ENV=development \
    NEXT_TELEMETRY_DISABLED=1 \
    NPM_CONFIG_FUND=false \
    NPM_CONFIG_UPDATE_NOTIFIER=false

WORKDIR /workspace

# Configure git dubious ownership safety for the workspace.
RUN git config --global --add safe.directory /workspace

CMD ["sleep", "infinity"]
