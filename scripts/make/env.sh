#!/bin/sh
# Bootstrap .env from the reviewed template, without overwriting local edits.
set -eu

. ./scripts/make/lib.sh

if [ -f .env ]; then
	info ".env already exists; leaving it untouched"
	exit 0
fi

[ -f .env.example ] || die ".env.example is missing"
cp .env.example .env
chmod 600 .env
info "created .env from .env.example"
