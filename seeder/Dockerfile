# -----------------------------------------------------------------------------
# Seeder image: runs gutenberg_parser and uploads chunks to the backend
# bulk-import endpoint.
# The parser binary is downloaded from the project GitHub releases at build time.
# Version and architecture can be overridden via build args.
# Invoked by: make seed (delegated from `make up seeder`), which removes the
# container and this image once the run finishes
# -----------------------------------------------------------------------------

ARG GUTENBERG_PARSER_VERSION=1.5.4
ARG GUTENBERG_PARSER_ARCH=x86_64-unknown-linux-gnu

# Fetch and extract gutenberg parser binary
#===============================================================================
FROM alpine:3.20 AS downloader
ARG GUTENBERG_PARSER_VERSION
ARG GUTENBERG_PARSER_ARCH
RUN apk add --no-cache wget tar \
 && wget -q -O /parser.tar.gz \
    "https://github.com/testingdb/gutenberg_parser/releases/download/v${GUTENBERG_PARSER_VERSION}/gutenberg_parser-${GUTENBERG_PARSER_ARCH}.tar.gz" \
 && mkdir -p /out \
 && tar -xzf /parser.tar.gz -C /out \
 && ls -la /out/

# Runtime (glibc required for the GNU binary)
#===============================================================================
FROM node:26-bookworm-slim

WORKDIR /app

COPY --chown=node:node run-seed.ts ./
COPY --from=downloader /out/gutenberg_parser /usr/local/bin/gutenberg_parser

RUN chmod +x /usr/local/bin/gutenberg_parser \
  && chown -R node:node /app

USER node

ENTRYPOINT ["node", "run-seed.ts"]